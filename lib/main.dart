import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'dart:async';
import 'dart:io';

import 'package:jichanglianmeng/pages/error.dart';
import 'package:jichanglianmeng/state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'application.dart';
import 'widgets/nodeunion_glass.dart';
import 'common/legacy_preferences.dart';
import 'common/frame_audit.dart';
import 'common/common.dart';

Future<void> main() async {
  try {
    WidgetsFlutterBinding.ensureInitialized();
    await linkManager.captureInitialLink();
    if (Platform.isLinux) await prepareLegacyLinuxPreferences();
    final previousErrorHandler = FlutterError.onError;
    FlutterError.onError = (details) {
      NodeUnionGlass.handleRenderingError(details.exception, details.stack);
      previousErrorHandler?.call(details);
    };
    FrameAudit.start(quality: () => NodeUnionGlass.quality.name);
    await NodeUnionGlass.initialize();
    LicenseRegistry.addLicense(() async* {
      yield LicenseEntryWithLineBreaks([
        'FlClash source',
      ], await rootBundle.loadString('assets/licenses/flclash.txt'));
      yield LicenseEntryWithLineBreaks([
        'mihomo / Clash.Meta',
      ], await rootBundle.loadString('assets/licenses/mihomo.txt'));
    });
    final version = await system.version;
    await initWebViewEnvironment();
    final container = await globalState.init(version);
    HttpOverrides.global = NodeUnionHttpOverrides();
    runApp(
      UncontrolledProviderScope(
        container: container,
        child: const Application(),
      ),
    );
  } catch (e, s) {
    return runApp(
      MaterialApp(
        home: InitErrorScreen(error: e, stack: s),
      ),
    );
  }
}
