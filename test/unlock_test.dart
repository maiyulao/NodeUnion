import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/common/tool_strings.dart';
import 'package:jichanglianmeng/views/proxies/unlock.dart';

void main() {
  testWidgets('shows partial results and retries the same node', (
    tester,
  ) async {
    final pending = Completer<Map<String, String>>();
    final calls = <String>[];
    await tester.pumpWidget(
      MaterialApp(
        home: UnlockDialog(
          node: 'Tokyo',
          check: (node) async {
            calls.add(node);
            if (calls.length == 1) return pending.future;
            throw StateError('offline');
          },
        ),
      ),
    );
    expect(find.byType(LinearProgressIndicator), findsOneWidget);
    pending.complete({
      'exit': '192.0.2.1  JP',
      'Netflix': 'likely',
      'ChatGPT': 'restricted',
      'Claude': 'challenge',
    });
    await tester.pumpAndSettle();
    expect(find.text(toolText('unlock_likely')), findsOneWidget);
    expect(find.text(toolText('unlock_restricted')), findsOneWidget);
    expect(find.text(toolText('unlock_challenge')), findsOneWidget);
    expect(find.text(toolText('unlock_unknown')), findsNWidgets(3));
    await tester.tap(find.text(toolText('unlockRetry')));
    await tester.pumpAndSettle();
    expect(calls, ['Tokyo', 'Tokyo']);
    expect(find.text(toolText('unlockFailed')), findsOneWidget);
  });
}
