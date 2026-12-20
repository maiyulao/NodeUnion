import 'dart:io';
import 'package:path/path.dart' as path;
import 'package:jichanglianmeng/common/common.dart';

class SingleInstanceLock {
  static final SingleInstanceLock _instance = SingleInstanceLock._internal();
  final List<RandomAccessFile> _files = [];
  SingleInstanceLock._internal();
  factory SingleInstanceLock() => _instance;

  /// Lock the legacy file first so an older installation cannot run alongside us.
  Future<bool> acquire({String? directory}) async {
    if (_files.isNotEmpty) return true;
    final home = directory ?? await appPath.homeDirPath;
    try {
      for (final name in [legacyLockName, 'NodeUnion.lock']) {
        final file = await File(
          path.join(home, name),
        ).open(mode: FileMode.append);
        try {
          await file.lock(FileLock.exclusive);
          _files.add(file);
        } catch (_) {
          await file.close();
          rethrow;
        }
      }
      return true;
    } catch (_) {
      await release();
      return false;
    }
  }

  Future<void> release() async {
    for (final file in _files.reversed) {
      await file.unlock();
      await file.close();
    }
    _files.clear();
  }
}

final singleInstanceLock = SingleInstanceLock();
