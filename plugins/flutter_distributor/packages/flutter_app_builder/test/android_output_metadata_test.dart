import 'dart:convert';
import 'dart:io';
import 'package:flutter_app_builder/src/build_config.dart';
import 'package:flutter_app_builder/src/builders/android/build_android_result.dart';
import 'package:test/test.dart';

void main() {
  test('APK packaging ignores cached ABIs absent from current Gradle metadata',
      () {
    final original = Directory.current;
    final project =
        Directory.systemTemp.createTempSync('nodeunion-apk-metadata-');
    try {
      Directory.current = project;
      final output = Directory('build/app/outputs/flutter-apk')
        ..createSync(recursive: true);
      File('${output.path}/app-arm64-v8a-release.apk')
          .writeAsStringSync('current');
      File('${output.path}/app-x86_64-release.apk').writeAsStringSync('stale');
      final metadata =
          File('build/app/outputs/apk/release/output-metadata.json');
      metadata.parent.createSync(recursive: true);
      metadata.writeAsStringSync(jsonEncode({
        'elements': [
          {'outputFile': 'app-arm64-v8a-release.apk'}
        ]
      }));
      final result = BuildAndroidResultResolver.apk().resolve(BuildConfig());
      expect(result.outputFiles.map((f) => f.uri.pathSegments.last),
          ['app-arm64-v8a-release.apk']);
      File('${output.path}/app-arm64-v8a-release.apk').deleteSync();
      expect(() => BuildAndroidResultResolver.apk().resolve(BuildConfig()),
          throwsStateError);
    } finally {
      Directory.current = original;
      project.deleteSync(recursive: true);
    }
  });
}
