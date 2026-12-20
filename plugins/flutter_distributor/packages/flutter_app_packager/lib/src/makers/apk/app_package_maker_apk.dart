import 'dart:io';
import 'package:flutter_app_packager/src/api/app_package_maker.dart';

class AppPackageMakerApk extends AppPackageMaker {
  @override
  String get name => 'apk';

  @override
  String get platform => 'android';

  @override
  String get packageFormat => 'apk';

  @override
  Future<MakeResult> make(MakeConfig config) {
    final artifacts = <File>[];
    for (final file in config.buildOutputFiles) {
      final splits = file.uri.pathSegments.last.split('-');
      if (splits.length > 2) {
        final sublist = splits.sublist(1, splits.length - 1);
        final outputPath = config.outputFile.path;
        final lastDotIndex = outputPath.lastIndexOf('.');
        final firstPart = outputPath.substring(0, lastDotIndex);
        final lastPart = outputPath.substring(lastDotIndex + 1);
        final output = '$firstPart-${sublist.join('-')}.${lastPart}';
        artifacts.add(file.copySync(output));
      } else {
        artifacts.add(file.copySync(config.outputFile.path));
      }
    }
    if (artifacts.isEmpty) throw StateError('No current APK was produced');
    final result = resultResolver.resolve(config);
    result.artifacts
      ..clear()
      ..addAll(artifacts);
    return Future.value(result);
  }
}
