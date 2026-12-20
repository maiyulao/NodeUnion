import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/scheduler.dart';

/// Local Profile-build diagnostics only; release builds never install a callback.
class FrameAudit {
  static final _frames = <FrameTiming>[];
  static var _batches = 0;
  static String Function()? _quality;
  static void start({String Function()? quality}) {
    _quality = quality;
    if (!kProfileMode) return;
    SchedulerBinding.instance.addTimingsCallback(_record);
  }

  static void _record(List<FrameTiming> frames) {
    _frames.addAll(frames);
    if (_frames.length < 60) return;
    final build =
        _frames.map((f) => f.buildDuration.inMicroseconds / 1000).toList()
          ..sort();
    final raster =
        _frames.map((f) => f.rasterDuration.inMicroseconds / 1000).toList()
          ..sort();
    final total = _frames.map((f) => f.totalSpan.inMicroseconds / 1000).toList()
      ..sort();
    final p95 = ((_frames.length - 1) * .95).floor();
    debugPrint(
      'NodeUnionFrameAudit ${jsonEncode({'quality': _quality?.call(), 'batch': _batches, 'frames': _frames.length, 'build_p95_ms': build[p95], 'raster_p95_ms': raster[p95], 'total_p95_ms': total[p95], 'max_ms': total.last, 'over_33ms': total.where((v) => v > 33).length})}',
    );
    _frames.clear();
    if (++_batches >= 6)
      SchedulerBinding.instance.removeTimingsCallback(_record);
  }
}
