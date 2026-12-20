import 'dart:io';
import 'package:flutter/foundation.dart';
import '../common/common.dart';
import '../common/node_choices.dart';
import 'providers.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class NodeRegion extends Notifier<String?> {
  @override
  String? build() => null;
  void select(String? region) => state = region;
}

final nodeRegionProvider = NotifierProvider<NodeRegion, String?>(
  NodeRegion.new,
);

class AppliedNodeConfig extends Notifier<(int?, int)> {
  @override
  (int?, int) build() => (null, 0);
  void publish(int? profileId) => state = (profileId, state.$2 + 1);
}

final appliedNodeConfigProvider =
    NotifierProvider<AppliedNodeConfig, (int?, int)>(AppliedNodeConfig.new);

final defaultNodeTargetProvider = FutureProvider.autoDispose<String?>((
  ref,
) async {
  final profileId = ref.watch(currentProfileProvider.select((p) => p?.id));
  final applied = ref.watch(appliedNodeConfigProvider);
  if (profileId == null || profileId != applied.$1) return null;
  try {
    final file = File(await appPath.configFilePath);
    if (!await file.exists()) return null;
    return await compute(defaultExitYaml, await file.readAsString());
  } catch (_) {
    return null;
  }
});

final nodeChoicesProvider = Provider.autoDispose<NodeChoices>((ref) {
  final groups = ref.watch(groupsProvider);
  final profile = ref.watch(currentProfileProvider);
  final target = ref.watch(defaultNodeTargetProvider);
  final applied = ref.watch(appliedNodeConfigProvider);
  if (profile == null || profile.id != applied.$1 || target.isLoading)
    return const NodeChoices(null, [], '', null);
  return buildNodeChoices(
    groups: groups,
    mode: ref.watch(patchClashConfigProvider.select((c) => c.mode)),
    preferred: profile.currentGroupName,
    finalTarget: target.isLoading ? null : target.asData?.value,
    selected: profile.selectedMap,
  );
});
