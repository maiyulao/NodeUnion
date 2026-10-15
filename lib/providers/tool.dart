import 'package:flutter_riverpod/flutter_riverpod.dart';

class NodeRegion extends Notifier<String?> {
  @override
  String? build() => null;
  void select(String? region) => state = region;
}

final nodeRegionProvider = NotifierProvider<NodeRegion, String?>(
  NodeRegion.new,
);
