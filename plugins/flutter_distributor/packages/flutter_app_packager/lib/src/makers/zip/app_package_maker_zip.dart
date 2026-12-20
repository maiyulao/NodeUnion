import 'dart:io';

import 'package:archive/archive_io.dart';
import 'package:path/path.dart' as p;
import 'package:flutter_app_packager/src/api/app_package_maker.dart';
import 'package:shell_executor/shell_executor.dart';

class AppPackageMakerZip extends AppPackageMaker {
  AppPackageMakerZip(String platform) {
    _platform = platform;
  }

  late String _platform;

  @override
  String get name => 'zip';
  @override
  String get platform => _platform;
  @override
  String get packageFormat => 'zip';

  @override
  Future<MakeResult> make(MakeConfig config) async {
    Directory appDirectory = config.buildOutputDirectory;
    Directory packagingDirectory = appDirectory;

    if (platform == 'macos') {
      // 由于使用 archive 在压缩时会导致 app 损坏，所以这里使用 7z 压缩。
      packagingDirectory = config.packagingDirectory;
      File appFile = appDirectory
          .listSync()
          .where((e) => e.path.endsWith('.app'))
          .map((e) => File(e.path))
          .first;
      await $('cp', ['-RH', appFile.path, packagingDirectory.path]);
      await $(
        '7z',
        ['a', config.outputFile.path, './${packagingDirectory.path}/*.app'],
      );
      packagingDirectory.deleteSync(recursive: true);
    } else if (platform == 'windows') {
      await zipWindowsBundle(packagingDirectory, config.outputFile.path);
    } else {
      final zipFileEncoder = ZipFileEncoder();
      zipFileEncoder.zipDirectory(
        packagingDirectory,
        filename: config.outputFile.path,
        followLinks: true,
      );
    }
    return resultResolver.resolve(config);
  }
}

// archive 3.x writes DEFLATE directory entries without a compressed stream.
// Include files only so extractors create their parent directories implicitly.
Future<void> zipWindowsBundle(Directory bundle, String output) async {
  final encoder = ZipFileEncoder()..create(output);
  try {
    await for (final entry in bundle.list(recursive: true)) {
      if (entry is File) {
        final relative = p.relative(entry.path, from: bundle.path);
        await encoder.addFile(entry, p.split(relative).join('/'));
      }
    }
  } finally {
    encoder.closeSync();
  }
}
