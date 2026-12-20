import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/common/connection_operation.dart';
import 'package:jichanglianmeng/common/tool_runtime.dart';
import 'package:jichanglianmeng/state.dart';

void main() {
  test('a missing response expires and cannot commit a late success', () async {
    final operation = ConnectionOperation();
    final response = Completer<bool>();
    var committed = false;
    operation.deadline('connecting', const Duration(milliseconds: 10));
    final work = () async {
      await operation.wait(response.future);
      committed = true;
    }();
    await expectLater(work, throwsA(isA<TimeoutException>()));
    response.complete(true);
    await Future<void>.delayed(Duration.zero);
    expect(committed, isFalse);
    expect(operation.active, isFalse);
  });

  test(
    'permission has its own deadline and ignores the previous timer',
    () async {
      final operation = ConnectionOperation();
      operation.deadline('connecting', const Duration(milliseconds: 5));
      operation.deadline('permission', const Duration(seconds: 90));
      await Future<void>.delayed(const Duration(milliseconds: 15));
      expect(operation.active, isTrue);
      expect(await operation.wait(Future.value(true)), isTrue);
      operation.invalidate();
    },
  );

  test('invalidated operation cannot affect the next operation', () async {
    final old = ConnectionOperation();
    final pending = Completer<void>();
    final work = old.wait(pending.future);
    old.invalidate();
    await expectLater(work, throwsStateError);
    final current = ConnectionOperation();
    expect(current.id, greaterThan(old.id));
    expect(await current.wait(Future.value('connected')), 'connected');
    pending.complete();
    expect(current.active, isTrue);
    current.invalidate();
  });

  test('late native stages cannot lock the UI after failure or retry', () {
    final runtime = ToolRuntime();
    final old = ConnectionOperation();
    runtime.operation = old;
    runtime.connectionStage({'operationId': old.id, 'stage': 'permission'});
    expect(runtime.transitioning, isTrue);
    old.invalidate();
    runtime.phase.value = ConnectionPhase.failed;
    runtime.connectionStage({'operationId': old.id, 'stage': 'connecting'});
    expect(runtime.transitioning, isFalse);
    final current = ConnectionOperation();
    runtime.operation = current;
    runtime.connectionStage({'operationId': old.id, 'stage': 'permission'});
    expect(runtime.phase.value, ConnectionPhase.failed);
    runtime.connectionStage({'operationId': current.id, 'stage': 'connecting'});
    expect(runtime.phase.value, ConnectionPhase.connecting);
    current.invalidate();
  });

  test(
    'cleanup is bounded and attempts every resource despite failure',
    () async {
      final attempted = <String>[];
      final hanging = Completer<bool>();
      final stopped = await stopConnectionResources([
        () {
          attempted.add('service');
          return hanging.future;
        },
        () async {
          attempted.add('listener');
          throw StateError('disconnected');
        },
        () async {
          attempted.add('proxy');
          return true;
        },
      ], timeout: const Duration(milliseconds: 10));
      expect(stopped, isFalse);
      expect(attempted, ['service', 'listener', 'proxy']);
      expect(await stopConnectionResources([() async => true]), isTrue);
      hanging.complete(true);
    },
  );

  test(
    'an old update task cannot replace the timer after reconnecting',
    () async {
      final state = GlobalState();
      final pending = Completer<void>();
      final old = state.startUpdateTasks([() => pending.future]);
      state.stopUpdateTasks();
      await state.startUpdateTasks([() async {}]);
      final currentTimer = state.timer;
      pending.complete();
      await old;
      expect(identical(state.timer, currentTimer), isTrue);
      expect(state.timer!.isActive, isTrue);
      state.stopUpdateTasks();
      state.tasks = [];
    },
  );

  test('cancellation before a wait remains observed', () async {
    final operation = ConnectionOperation();
    operation.deadline('disconnecting', Duration.zero);
    await Future<void>.delayed(const Duration(milliseconds: 1));
    await expectLater(operation.wait(Future.value(true)), throwsStateError);
  });
}
