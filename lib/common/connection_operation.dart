import 'dart:async';

/// A deadline belongs to the operation, not to the Future being awaited.
/// Expiring it also prevents continuations from committing late results.
class ConnectionOperation {
  static int _sequence = 0;
  final int id = ++_sequence;
  final Stopwatch elapsed = Stopwatch()..start();
  final _cancelled = Completer<void>();
  Timer? _timer;

  ConnectionOperation() {
    // Cancellation can precede the next wait. Keep the signal observed.
    _cancelled.future.ignore();
  }
  bool active = true;
  String stage = 'preparing';

  void deadline(String name, Duration duration) {
    check();
    stage = name;
    _timer?.cancel();
    _timer = Timer(
      duration,
      () => invalidate(TimeoutException(name, duration)),
    );
  }

  void check() {
    if (!active)
      throw StateError('Connection operation $id is no longer active');
  }

  Future<T> wait<T>(Future<T> future) async {
    check();
    final result = await Future.any<T>([
      future,
      _cancelled.future.then<T>((_) => throw StateError('Operation expired')),
    ]);
    check();
    return result;
  }

  void invalidate([Object? error]) {
    if (!active) return;
    active = false;
    _timer?.cancel();
    if (error == null) {
      _cancelled.complete();
    } else {
      _cancelled.completeError(error);
    }
  }
}

/// Attempt independent resources concurrently, each with a finite deadline.
/// A failed resource must never prevent another resource from being stopped.
Future<bool> stopConnectionResources(
  List<Future<bool> Function()> resources, {
  Duration timeout = const Duration(seconds: 8),
}) async {
  final results = await Future.wait(
    resources.map((stop) async {
      try {
        return await Future.sync(stop).timeout(timeout);
      } catch (_) {
        return false;
      }
    }),
  );
  return results.every((stopped) => stopped);
}
