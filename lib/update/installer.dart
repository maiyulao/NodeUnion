import 'dart:ffi';
import 'dart:io';

import 'package:ffi/ffi.dart';
import 'package:path/path.dart' as p;

import '../common/system.dart';
import '../plugins/app.dart';
import 'release.dart';
import 'windows_portable.dart';

Future<UpdateTarget?> detectUpdateTarget() async {
  if (Platform.isAndroid) {
    return UpdateTarget.android(
      await app!.methodChannel
          .invokeMethod<String>('updateTarget')
          .timeout(const Duration(seconds: 15)),
    );
  }
  if (Platform.isMacOS) return UpdateTarget.mac;
  if (Platform.isWindows && Abi.current() == Abi.windowsX64) {
    final directory = File(Platform.resolvedExecutable).parent;
    return await File(p.join(directory.path, 'unins000.exe')).exists()
        ? UpdateTarget.setup
        : UpdateTarget.portable;
  }
  if (Platform.isLinux && Abi.current() == Abi.linuxX64) {
    if (_appImage != null) return UpdateTarget.appImage;
    // Check the package owner, since dpkg and rpm can coexist.
    final exe = Platform.resolvedExecutable;
    if (await File('/usr/bin/dpkg-query').exists()) {
      final result = await Process.run('/usr/bin/dpkg-query', ['-S', exe]);
      if (result.exitCode == 0 &&
          result.stdout.toString().startsWith('jichanglianmeng:')) {
        return UpdateTarget.deb;
      }
    }
    if (await File('/usr/bin/rpm').exists()) {
      final result = await Process.run('/usr/bin/rpm', [
        '-qf',
        '--queryformat',
        '%{NAME}',
        exe,
      ]);
      if (result.exitCode == 0 && result.stdout == 'jichanglianmeng') {
        return UpdateTarget.rpm;
      }
    }
  }
  return null;
}

String? get _appImage {
  final path = Platform.environment['APPIMAGE'];
  final appDir = Platform.environment['APPDIR'];
  if (path == null ||
      !p.isAbsolute(path) ||
      appDir == null ||
      !p.isWithin(appDir, Platform.resolvedExecutable)) {
    return null;
  }
  return path;
}

/// True means the desktop app must save its settings, disconnect and exit.
Future<bool> installUpdate(
  UpdateRelease release,
  UpdateTarget target,
  File? file,
) async {
  switch (target) {
    case UpdateTarget.arm64:
    case UpdateTarget.arm32:
    case UpdateTarget.x86_64:
    case UpdateTarget.play:
      final started = await app!.methodChannel.invokeMethod<bool>(
        'installUpdate',
        {'path': file?.path, 'version': release.version},
      );
      if (started != true) throw StateError('Installer unavailable');
      return false;
    case UpdateTarget.setup:
      final directory = p.dirname(Platform.resolvedExecutable);
      if (!windows!.runas(file!.path, '/DIR="$directory" /NORESTART')) {
        throw StateError('Setup did not start');
      }
    case UpdateTarget.portable:
      await installPortable(file!);
    case UpdateTarget.mac:
      final current = File(Platform.resolvedExecutable).parent.parent.parent;
      await replaceMacBundle(file!, release.version, current, _restart);
    case UpdateTarget.appImage:
      await replaceAppImage(file!, File(_appImage!), _restart);
    case UpdateTarget.deb:
    case UpdateTarget.rpm:
      final args = target == UpdateTarget.deb
          ? ['/usr/bin/dpkg', '-i', file!.path]
          : ['/usr/bin/rpm', '-U', file!.path];
      if (!await File('/usr/bin/pkexec').exists()) {
        await _run('/usr/bin/xdg-open', [file.path]);
        return false;
      }
      await _run('/usr/bin/pkexec', args);
      await _restart(Platform.resolvedExecutable, null);
  }
  return true;
}

Future<String> _run(String command, List<String> args) async {
  final result = await Process.run(command, args);
  if (result.exitCode != 0) {
    throw ProcessException(command, [], 'Update failed', result.exitCode);
  }
  return result.stdout.toString().trim();
}

typedef Restart = Future<void> Function(String destination, Directory? backup);

Future<void> _restart(String destination, Directory? backup) async {
  // Wait for the old process to release its single-instance lock. All paths
  // are positional arguments, including names containing spaces or quotes.
  await Process.start(
    '/bin/sh',
    [
      '-c',
      r'''
while kill -0 "$1" 2>/dev/null; do sleep 0.2; done
if [ -n "$3" ]; then
  if /usr/bin/open -n "$2"; then
    /bin/rm -rf "$3"
  else
    /bin/mv "$2" "$3/failed.app" && /bin/mv "$3/NodeUnion.app" "$2" && /usr/bin/open -n "$2"
  fi
else
  exec "$2"
fi
''',
      'NodeUnion',
      '$pid',
      destination,
      backup?.path ?? '',
    ],
    mode: ProcessStartMode.detached,
    workingDirectory: '/',
  );
}

Future<void> replaceAppImage(
  File download,
  File current,
  Restart restart,
) async {
  if (await FileSystemEntity.type(current.path, followLinks: false) !=
      FileSystemEntityType.file) {
    throw StateError('Invalid AppImage path');
  }
  final stage = await current.parent.createTemp('.nodeunion-');
  try {
    final next = await download.copy(p.join(stage.path, 'NodeUnion.AppImage'));
    await _run('/bin/chmod', ['755', next.path]);
    final previous = p.join(stage.path, 'previous');
    await _run('/bin/ln', [current.path, previous]);
    await next.rename(current.path);
    try {
      await restart(current.path, null);
    } catch (_) {
      await File(previous).rename(current.path);
      rethrow;
    }
  } finally {
    await stage.delete(recursive: true);
  }
}

// Darwin's RENAME_SWAP atomically exchanges two non-empty app bundles.
void _swapBundles(String current, String staged) {
  final swap = DynamicLibrary.process()
      .lookupFunction<
        Int32 Function(Pointer<Utf8>, Pointer<Utf8>, Uint32),
        int Function(Pointer<Utf8>, Pointer<Utf8>, int)
      >('renamex_np');
  using((arena) {
    if (swap(
          current.toNativeUtf8(allocator: arena),
          staged.toNativeUtf8(allocator: arena),
          2,
        ) !=
        0) {
      throw const FileSystemException('Cannot replace application');
    }
  });
}

Future<void> replaceMacBundle(
  File dmg,
  String version,
  Directory current,
  Restart restart,
) async {
  if (p.basename(current.path) != 'NodeUnion.app' ||
      current.path.contains('/AppTranslocation/') ||
      !await File(p.join(current.path, 'Contents/MacOS/NodeUnion')).exists()) {
    throw const FileSystemException('Install NodeUnion in Applications first');
  }
  final stage = await current.parent.createTemp('.nodeunion-');
  final staged = p.join(stage.path, 'NodeUnion.app');
  var keepBackup = false;
  try {
    final mount = p.join(stage.path, 'image');
    await _run('/usr/bin/hdiutil', [
      'attach',
      '-readonly',
      '-noautoopen',
      '-nobrowse',
      '-mountpoint',
      mount,
      dmg.path,
    ]);
    try {
      final source = p.join(mount, 'NodeUnion.app');
      if (await FileSystemEntity.type(source, followLinks: false) !=
          FileSystemEntityType.directory) {
        throw const UpdateIntegrityError();
      }
      await _run('/usr/bin/ditto', [source, staged]);
    } finally {
      await _run('/usr/bin/hdiutil', ['detach', mount]);
    }
    final plist = p.join(staged, 'Contents/Info.plist');
    Future<String> readKey(String key) =>
        _run('/usr/bin/plutil', ['-extract', key, 'raw', '-o', '-', plist]);
    if (await readKey('CFBundleIdentifier') != 'com.jichanglianmeng.app' ||
        await readKey('CFBundleShortVersionString') != version ||
        await readKey('CFBundleExecutable') != 'NodeUnion') {
      throw const UpdateIntegrityError();
    }
    await _run('/usr/bin/codesign', ['--verify', '--deep', '--strict', staged]);
    _swapBundles(current.path, staged);
    keepBackup = true;
    try {
      await restart(current.path, stage);
    } catch (_) {
      _swapBundles(current.path, staged);
      keepBackup = false;
      rethrow;
    }
  } finally {
    if (!keepBackup) await stage.delete(recursive: true);
  }
}
