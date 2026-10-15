import 'dart:async';
import 'dart:io';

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
