import 'dart:io';
import 'dart:isolate';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:path/path.dart' as p;

enum UpdateTarget {
  arm64('android-arm64-v8a.apk'),
  arm32('android-armeabi-v7a.apk'),
  x86_64('android-x86_64.apk'),
  play(''),
  setup('windows-amd64-setup.exe'),
  portable('windows-amd64.zip'),
  mac('macos-universal.dmg'),
  deb('linux-x64.deb'),
  rpm('linux-x64.rpm'),
  appImage('linux-x64.AppImage');

  const UpdateTarget(this.suffix);
  final String suffix;

  static UpdateTarget? android(String? abi) => switch (abi) {
    'arm64-v8a' => arm64,
    'armeabi-v7a' => arm32,
    'x86_64' => x86_64,
    'play' => play,
    _ => null,
  };
}

class UpdateRelease {
  final String tag;
  final List<String> notes;
  final List<dynamic> _assets;
  final String _repository;

  UpdateRelease._(this.tag, this.notes, this._assets, this._repository);

  String get version => tag.substring(1);

  factory UpdateRelease.fromGitHub(
    Map<String, dynamic> data,
    String repository,
  ) {
    final tag = data['tag_name'];
    if (tag is! String ||
        !RegExp(r'^v[0-9]+\.[0-9]+\.[0-9]+$').hasMatch(tag) ||
        data['draft'] == true ||
        data['prerelease'] == true) {
      throw const FormatException('Invalid release');
    }
    final notes = RegExp(r'^- +(.+)$', multiLine: true)
        .allMatches(data['body'] as String? ?? '')
        .map((m) => m[1]!.trim().replaceAll('**', '').replaceAll('`', ''))
        .toList();
    return UpdateRelease._(tag, notes, data['assets'] as List, repository);
  }

  // Never infer an installer from a file extension or accept an unrelated URL.
  UpdatePackage? packageFor(UpdateTarget target) {
    if (target == UpdateTarget.play) return null;
    for (final suffix in [
      target.suffix,
      if (target == UpdateTarget.mac) 'macos-universal-adhoc.dmg',
    ]) {
      final name = 'NodeUnion-$version-$suffix';
      final found = _assets.whereType<Map>().where((a) => a['name'] == name);
      if (found.isEmpty) continue;
      if (found.length != 1) return null;
      final asset = found.single;
      final size = asset['size'];
      final digest = asset['digest'];
      final url = Uri.tryParse(asset['browser_download_url'] as String? ?? '');
      if (size is! int ||
          size <= 0 ||
          size > 512 * 1024 * 1024 ||
          digest is! String ||
          !RegExp(r'^sha256:[0-9a-f]{64}$').hasMatch(digest) ||
          url == null ||
          url.scheme != 'https' ||
          url.authority != 'github.com' ||
          url.hasQuery ||
          url.hasFragment ||
          url.path.toLowerCase() !=
              '/$_repository/releases/download/$tag/$name'.toLowerCase() ||
          !url.path.endsWith('/releases/download/$tag/$name')) {
        return null;
      }
      return UpdatePackage._(name, size, url, digest.substring(7));
    }
    return null;
  }
}

class UpdatePackage {
  final String name;
  final int size;
  final Uri url;
  final String digest;
  const UpdatePackage._(this.name, this.size, this.url, this.digest);

  Future<bool> matches(File file) async {
    if (await FileSystemEntity.type(file.path, followLinks: false) !=
            FileSystemEntityType.file ||
        await file.length() != size) {
      return false;
    }
    // Hash large APKs outside the Flutter UI isolate.
    final path = file.path;
    return await Isolate.run(() => _sha256(path)) == digest;
  }

  static Future<String> _sha256(String path) async =>
      (await sha256.bind(File(path).openRead()).first).toString();
}

class UpdateIntegrityError implements Exception {
  const UpdateIntegrityError();
}

class UpdateDownloader {
  final Dio dio;
  final Directory directory;
  UpdateDownloader(this.dio, this.directory);

  // On the next launch, reclaim packages already installed and interrupted
  // downloads. Keep a newer verified download for permission retries.
  Future<void> cleanCache(String version) async {
    try {
      if (!await directory.exists()) return;
      await for (final file in directory.list(followLinks: false)) {
        if (file is! File) continue;
        final name = p.basename(file.path);
        if (!name.startsWith('NodeUnion-')) continue;
        if (name.startsWith('NodeUnion-$version-') ||
            name.endsWith('.part') ||
            DateTime.now().difference(await file.lastModified()).inDays >= 7) {
          await file.delete();
        }
      }
    } on FileSystemException {
      // An installer may still have the file open.
    }
  }

  Future<ResponseBody> _open(Uri url, CancelToken token) async {
    for (var redirects = 0; redirects <= 4; redirects++) {
      final response = await dio.getUri<ResponseBody>(
        url,
        cancelToken: token,
        options: Options(
          responseType: ResponseType.stream,
          followRedirects: false,
          receiveTimeout: const Duration(seconds: 45),
          validateStatus: (code) =>
              const {200, 301, 302, 303, 307, 308}.contains(code),
        ),
      );
      final body = response.data!;
      if (response.statusCode == 200) return body;
      await body.stream.listen(null).cancel();
      final location = response.headers.value(HttpHeaders.locationHeader);
      if (location == null) break;
      url = url.resolve(location);
      if (url.scheme != 'https' ||
          !const {
            'github.com',
            'release-assets.githubusercontent.com',
            'objects.githubusercontent.com',
            'github-releases.githubusercontent.com',
          }.contains(url.authority)) {
        break;
      }
    }
    throw const FormatException('Invalid release redirect');
  }

  Future<File> download(
    UpdatePackage package, {
    required CancelToken token,
    required void Function(int received) onProgress,
    required void Function() onVerify,
  }) async {
    void checkCancelled() {
      if (token.isCancelled) throw token.cancelError!;
    }

    checkCancelled();
    await directory.create(recursive: true);
    final file = File(p.join(directory.path, package.name));
    final partial = File('${file.path}.part');
    if (await file.exists()) {
      onVerify();
      if (await package.matches(file)) {
        checkCancelled();
        return file;
      }
      await file.delete();
    }
    checkCancelled();
    if (await partial.exists()) await partial.delete();
    await partial.create(exclusive: true);
    try {
      onProgress(0);
      final body = await _open(package.url, token);
      var received = 0;
      var percent = -1;
      final sink = await partial.open(mode: FileMode.write);
      try {
        await for (final bytes in body.stream) {
          checkCancelled();
          received += bytes.length;
          if (received > package.size) throw const UpdateIntegrityError();
          await sink.writeFrom(bytes);
          final next = received * 100 ~/ package.size;
          if (percent != next) {
            onProgress(received);
            percent = next;
          }
        }
      } finally {
        await sink.close();
      }
      checkCancelled();
      onVerify();
      if (!await package.matches(partial)) throw const UpdateIntegrityError();
      checkCancelled();
      return await partial.rename(file.path);
    } finally {
      if (await partial.exists()) await partial.delete();
    }
  }
}
