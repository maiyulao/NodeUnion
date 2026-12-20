import 'dart:io';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';
import 'legacy_brand.dart';

/// Linux previously allowed the executable name to determine the prefs folder.
/// Copy once before SharedPreferences is initialized; never replace newer prefs.
Future<void> prepareLegacyLinuxPreferences({
  Directory? supportDirectory,
}) async {
  final current = supportDirectory ?? await getApplicationSupportDirectory();
  final previous = Directory(
    path.join(current.parent.path, legacyLinuxExecutable),
  );
  final source = File(path.join(previous.path, 'shared_preferences.json'));
  final target = File(path.join(current.path, 'shared_preferences.json'));
  if (path.equals(current.path, previous.path) ||
      await target.exists() ||
      !await source.exists())
    return;
  await current.create(recursive: true);
  final temporary = File('${target.path}.nodeunion-migration');
  try {
    await source.copy(temporary.path);
    await temporary.rename(target.path);
  } finally {
    if (await temporary.exists()) await temporary.delete();
  }
}
