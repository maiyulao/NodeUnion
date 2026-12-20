import 'dart:async';
import 'dart:io';
import 'package:jichanglianmeng/common/raster_quality.dart';
import 'package:jichanglianmeng/common/lock.dart';
import 'package:jichanglianmeng/widgets/list.dart';
import 'package:jichanglianmeng/common/legacy_preferences.dart';
import 'package:jichanglianmeng/common/legacy_brand.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:jichanglianmeng/widgets/nodeunion_glass.dart';
import 'package:jichanglianmeng/common/helper_migration.dart';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/intl.dart';
import 'package:jichanglianmeng/common/core_process.dart';
import 'package:jichanglianmeng/common/navigation.dart';
import 'package:jichanglianmeng/common/tool_runtime.dart';
import 'package:jichanglianmeng/common/tool_strings.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/l10n/l10n.dart';
import 'package:jichanglianmeng/models/profile.dart';
import 'package:jichanglianmeng/widgets/subscription_info_view.dart';
import 'package:jichanglianmeng/widgets/tool_card.dart';

void main() {
  setUp(() async {
    await AppLocalizations.load(const Locale('en'));
  });

  test('four primary destinations stay available with no subscriptions', () {
    final items = navigation.getItems();
    for (final mode in [
      NavigationItemMode.mobile,
      NavigationItemMode.desktop,
    ]) {
      expect(
        items
            .where((item) => item.modes.contains(mode))
            .map((item) => item.label),
        [
          PageLabel.dashboard,
          PageLabel.proxies,
          PageLabel.profiles,
          PageLabel.tools,
        ],
      );
    }
    expect(
      items.singleWhere((item) => item.label == PageLabel.airport).modes,
      isEmpty,
    );
  });

  test('configured service stays in mobile and desktop primary navigation', () {
    final items = navigation.getItems(hasService: true);
    for (final mode in [
      NavigationItemMode.mobile,
      NavigationItemMode.desktop,
    ]) {
      expect(
        items
            .where((item) => item.modes.contains(mode))
            .map((item) => item.label),
        [
          PageLabel.dashboard,
          PageLabel.proxies,
          PageLabel.profiles,
          PageLabel.airport,
          PageLabel.tools,
        ],
      );
    }
    expect(
      pageLabelMessage(PageLabel.airport, airportName: 'My service'),
      'My service',
    );
  });

  test(
    'helper migration quotes paths and gates all mutations on ownership',
    () {
      final script = helperMigrationScript(
        helperPath: "C:\u005cApps\u005cO'Neil\u005cNodeUnionHelperService.exe",
        legacyPath: 'legacy.exe',
        resultPath: 'result.txt',
        expectedHash: 'expected',
      );
      expect(script, contains("O''Neil"));
      expect(script, contains(r'if ($newOwned)'));
      expect(script, contains(r'Owns-Service $old $oldPath'));
      expect(script, contains(r'$hash -eq $expectedHash'));
      expect(
        script.indexOf(r'if (!$healthy)'),
        lessThan(script.indexOf(r'& sc.exe delete $oldName')),
      );
      expect(script, contains(r'if ($oldWasRunning) { Start-Service'));
    },
  );

  testWidgets(
    'glass initialization failure leaves navigation and controls usable',
    (tester) async {
      NodeUnionGlass.available = false;
      var selected = 0;
      var clicked = false;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Column(
              children: [
                NodeUnionButton(
                  onPressed: () => clicked = true,
                  child: const Text('Start'),
                ),
                NodeUnionTabs(
                  icons: const [Icon(Icons.home), Icon(Icons.settings)],
                  labels: const ['Connect', 'Settings'],
                  selectedIndex: 0,
                  onSelected: (i) => selected = i,
                ),
              ],
            ),
          ),
        ),
      );
      await tester.tap(find.text('Start'));
      await tester.tap(find.text('Settings'));
      expect(clicked, isTrue);
      expect(selected, 1);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('disabled glass fallback cannot dispatch connection actions', (
    tester,
  ) async {
    NodeUnionGlass.available = false;
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: NodeUnionButton(onPressed: null, child: Text('Preparing')),
        ),
      ),
    );
    expect(
      tester.widget<FilledButton>(find.byType(FilledButton)).onPressed,
      isNull,
    );
  });

  test(
    'glass quality choice is stored independently of old theme settings',
    () async {
      SharedPreferences.setMockInitialValues({'config': 'existing-theme'});
      await NodeUnionGlass.setLight(true);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('nodeunion.glass.light'), isTrue);
      expect(prefs.getString('config'), 'existing-theme');
      await NodeUnionGlass.setLight(false);
    },
  );

  test(
    'Linux preference migration preserves old data and never replaces newer preferences',
    () async {
      final root = await Directory.systemTemp.createTemp(
        'nodeunion-prefs-test-',
      );
      try {
        final old = Directory('${root.path}/$legacyLinuxExecutable');
        final current = Directory('${root.path}/com.follow.clash');
        await old.create();
        final source = File('${old.path}/shared_preferences.json');
        await source.writeAsString('{"theme":"custom","profiles":[1,2]}');
        await prepareLegacyLinuxPreferences(supportDirectory: current);
        final target = File('${current.path}/shared_preferences.json');
        expect(await target.readAsString(), await source.readAsString());
        await target.writeAsString('newer-settings');
        await prepareLegacyLinuxPreferences(supportDirectory: current);
        expect(await target.readAsString(), 'newer-settings');
        expect(await source.exists(), isTrue);
      } finally {
        await root.delete(recursive: true);
      }
    },
  );

  testWidgets(
    'full settings routes expose the destination and preserve back navigation',
    (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ListItem.open(
              title: const Text('Appearance'),
              delegate: const OpenDelegate(
                widget: Scaffold(body: Text('Glass settings')),
              ),
            ),
          ),
        ),
      );
      await tester.tap(find.text('Appearance'));
      await tester.pumpAndSettle();
      expect(find.text('Glass settings'), findsOneWidget);
      expect(find.text('Appearance'), findsNothing);
      Navigator.of(tester.element(find.text('Glass settings'))).pop();
      await tester.pumpAndSettle();
      expect(find.text('Appearance'), findsOneWidget);
    },
  );

  test(
    'service ownership accepts the exact installation and rejects foreign paths',
    () {
      expect(
        serviceOwnsExecutable(
          r'"C:\Apps\NodeUnionHelperService.exe" --service',
          r'c:\apps\NodeUnionHelperService.exe',
        ),
        isTrue,
      );
      expect(
        serviceOwnsExecutable(
          r'"C:\Other\NodeUnionHelperService.exe"',
          r'C:\Apps\NodeUnionHelperService.exe',
        ),
        isFalse,
      );
      expect(
        serviceOwnsExecutable(
          r'C:\Apps\NodeUnionHelperService.exe.bak',
          r'C:\Apps\NodeUnionHelperService.exe',
        ),
        isFalse,
      );
      expect(
        serviceOwnsExecutable(
          '"unterminated',
          r'C:\Apps\NodeUnionHelperService.exe',
        ),
        isFalse,
      );
    },
  );

  test(
    'legacy process lock prevents a second client and releases cleanly',
    () async {
      if (Platform.isWindows) return;
      final dir = await Directory.systemTemp.createTemp('nodeunion-lock-test-');
      final lock = SingleInstanceLock();
      final child = await Process.start('/usr/bin/python3', [
        '-c',
        'import fcntl,sys; f=open(sys.argv[1],"a"); fcntl.lockf(f,fcntl.LOCK_EX); print("locked",flush=True); sys.stdin.readline()',
        '${dir.path}/$legacyLockName',
      ]);
      try {
        await child.stdout.first.timeout(const Duration(seconds: 5));
        expect(
          await lock
              .acquire(directory: dir.path)
              .timeout(const Duration(seconds: 2)),
          isFalse,
        );
        child.stdin.writeln('release');
        await child.exitCode;
        expect(await lock.acquire(directory: dir.path), isTrue);
        expect(await File('${dir.path}/NodeUnion.lock').exists(), isTrue);
      } finally {
        child.kill();
        await lock.release();
        await dir.delete(recursive: true);
      }
    },
  );

  test(
    'glass quality ignores a warm-up spike and reacts to sustained frame pressure',
    () {
      final monitor = RasterQualityMonitor();
      expect(
        monitor.add(
          raster: const Duration(milliseconds: 200),
          total: const Duration(milliseconds: 250),
        ),
        isFalse,
      );
      for (var i = 0; i < 59; i++) {
        expect(
          monitor.add(
            raster: const Duration(milliseconds: 4),
            total: const Duration(milliseconds: 12),
          ),
          isFalse,
        );
      }
      for (var i = 0; i < 59; i++) {
        expect(
          monitor.add(
            raster: const Duration(milliseconds: 4),
            total: const Duration(milliseconds: 80),
          ),
          isFalse,
        );
      }
      expect(
        monitor.add(
          raster: const Duration(milliseconds: 4),
          total: const Duration(milliseconds: 80),
        ),
        isTrue,
      );
    },
  );

  testWidgets('shader fallback preserves in-progress input and widget state', (
    tester,
  ) async {
    NodeUnionGlass.available = true;
    NodeUnionGlass.light.value = true;
    try {
      await tester.pumpWidget(
        const MaterialApp(
          home: NodeUnionGlassRoot(child: Scaffold(body: TextField())),
        ),
      );
      await tester.enterText(find.byType(TextField), 'preserved draft');
      NodeUnionGlass.available = false;
      NodeUnionGlass.light.value = false;
      await tester.pump();
      expect(find.text('preserved draft'), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    } finally {
      NodeUnionGlass.available = false;
      NodeUnionGlass.light.value = false;
    }
  });

  test(
    'subscription imports retain token semantics and normalize deep links',
    () {
      expect(
        subscriptionUrl(' https://EXAMPLE.com/sub?token=test-secret#fragment '),
        'https://example.com/sub?token=test-secret',
      );
      for (final scheme in ['nodeunion', 'clash', 'clashmeta', 'flclash']) {
        expect(
          subscriptionUrl(
            '$scheme://install-config?url=https%3A%2F%2Fexample.com%2Fsub%3Ftoken%3Dx',
          ),
          'https://example.com/sub?token=x',
        );
      }
      expect(subscriptionUrl('file:///private/config.yaml'), isNull);
      expect(subscriptionUrl('javascript:alert(1)'), isNull);
      expect(subscriptionUrl('not a URL'), isNull);
    },
  );

  test(
    'diagnostic redaction removes URL paths, query tokens and proxy credentials',
    () {
      final result = redactDiagnosticText(
        'https://user:pass@example.com/link/secret?token=secret\n'
        'password: test-password\nuuid: test-uuid\nAuthorization: Bearer abc\n'
        'vmess://encoded-secret\n{"private-key":"private-secret"}',
      );
      for (final secret in [
        'user:pass',
        'link/secret',
        'token=secret',
        'test-password',
        'test-uuid',
        'Bearer abc',
        'encoded-secret',
        'private-secret',
      ]) {
        expect(result, isNot(contains(secret)));
      }
      expect(result, contains('https://example.com/…'));
    },
  );

  test(
    'fullscreen advertising is blocked until initialization and throughout critical work',
    () {
      final runtime = ToolRuntime();
      expect(runtime.canShowFullScreenAd, isFalse);
      runtime.ready = true;
      expect(runtime.canShowFullScreenAd, isTrue);
      runtime.enter();
      runtime.enter();
      runtime.leave();
      expect(runtime.canShowFullScreenAd, isFalse);
      runtime.leave();
      runtime.leave();
      expect(runtime.busy.value, 0);
      for (final phase in [
        ConnectionPhase.preparing,
        ConnectionPhase.awaitingPermission,
        ConnectionPhase.connecting,
        ConnectionPhase.disconnecting,
      ]) {
        runtime.phase.value = phase;
        expect(runtime.canShowFullScreenAd, isFalse);
      }
    },
  );

  test('partial or malformed subscription headers remain usable', () {
    final value = SubscriptionInfo.formHString(
      'upload=12;broken; download=8; total=invalid; expire=-3',
    );
    expect(value.upload + value.download, 20);
    expect(value.total, 0);
    expect(value.expire, 0);
    expect(SubscriptionInfo.formHString(null).total, 0);
  });

  test('prominent cards repair low-contrast theme colors', () {
    expect(
      ToolCard.foregroundFor(const Color(0xffdcc6c8), Colors.white),
      Colors.black,
    );
    expect(ToolCard.foregroundFor(Colors.black, Colors.white), Colors.white);
  });

  test('regions support flags and names without altering node identifiers', () {
    expect(proxyRegion('🇯🇵 Tokyo 01'), '🇯🇵');
    expect(proxyRegion('香港 02'), '🇭🇰');
    expect(proxyRegion('Singapore 03'), '🇸🇬');
    expect(proxyRegion('DIRECT'), '🌐');
  });

  test('existing languages have tool-oriented navigation', () {
    for (final locale in ['en', 'zh_CN', 'ja', 'ru']) {
      Intl.defaultLocale = locale;
      for (final key in [
        'connect',
        'nodes',
        'subscriptions',
        'settings',
        'permission',
        'unknown',
        'licenses',
      ]) {
        expect(toolText(key).isNotEmpty, isTrue);
        if (locale != 'en') expect(toolText(key), isNot(key));
      }
    }
  });

  testWidgets('missing allowance is not shown as unlimited', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: ToolCard(child: SubscriptionInfoView())),
      ),
    );
    expect(find.textContaining('Not provided'), findsOneWidget);
    expect(find.byType(LinearProgressIndicator), findsNothing);
    expect(tester.takeException(), isNull);
  });

  testWidgets('over-quota usage clamps progress in narrow dark layouts', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData.dark(),
        home: const Scaffold(
          body: ToolCard(
            child: SubscriptionInfoView(
              subscriptionInfo: SubscriptionInfo(
                upload: 150,
                download: 50,
                total: 100,
              ),
            ),
          ),
        ),
      ),
    );
    expect(
      tester
          .widget<LinearProgressIndicator>(find.byType(LinearProgressIndicator))
          .value,
      1,
    );
    expect(tester.takeException(), isNull);
  });

  test('missing packaged core fails immediately', () async {
    await expectLater(
      launchConnectedCore(
        executable: '/missing/nodeunion/core',
        arguments: [],
        connected: Completer<void>().future,
      ),
      throwsStateError,
    );
  });

  test('early core exit does not leave an infinite connection wait', () async {
    await expectLater(
      launchConnectedCore(
        executable: '/bin/sh',
        arguments: ['-c', 'exit 7'],
        connected: Completer<void>().future,
        timeout: const Duration(seconds: 2),
      ),
      throwsStateError,
    );
  }, skip: Platform.isWindows);

  test('unresponsive core is terminated on startup timeout', () async {
    await expectLater(
      launchConnectedCore(
        executable: '/bin/sh',
        arguments: ['-c', 'exec sleep 5'],
        connected: Completer<void>().future,
        timeout: const Duration(milliseconds: 100),
      ),
      throwsA(isA<TimeoutException>()),
    );
  }, skip: Platform.isWindows);
}
