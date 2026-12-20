import 'package:yaml/yaml.dart';
import '../enum/enum.dart';
import '../models/models.dart';

const userModes = [Mode.rule, Mode.global];
Mode userMode(Mode mode) => mode == Mode.direct ? Mode.rule : mode;

class NodeStep {
  final String group;
  final String target;
  const NodeStep(this.group, this.target);
}

class NodeChoice {
  final Proxy proxy;
  final bool automatic;
  final List<NodeStep> path;
  final String? testUrl;
  const NodeChoice(
    this.proxy,
    this.path, {
    this.automatic = false,
    this.testUrl,
  });
  bool get canCheckUnlock =>
      !automatic &&
      isNetworkNode(proxy) &&
      !{
        'direct',
        'dns',
        'selector',
        'urltest',
        'fallback',
        'relay',
        'loadbalance',
      }.contains(proxy.type.toLowerCase());

  String get id => '${automatic ? 'auto' : 'node'}:${proxy.name}';
}

class NodeChoices {
  final String? root;
  final List<NodeChoice> choices;
  final String actualNode;
  final String? selectedId;
  const NodeChoices(this.root, this.choices, this.actualNode, this.selectedId);
}

bool isNetworkNode(Proxy proxy) =>
    !{
      'DIRECT',
      'REJECT',
      'REJECT-DROP',
      'PASS',
      'COMPATIBLE',
      'GLOBAL',
    }.contains(proxy.name.toUpperCase()) &&
    !{
      'reject',
      'rejectdrop',
      'pass',
      'compatible',
    }.contains(proxy.type.toLowerCase());

String? defaultExit(Iterable<dynamic> rules) {
  for (final raw in rules.toList().reversed) {
    final parts = raw.toString().split(',').map((s) => s.trim()).toList();
    if (parts.length >= 2 &&
        {'MATCH', 'FINAL'}.contains(parts.first.toUpperCase()))
      return parts[1];
  }
  return null;
}

NodeChoices buildNodeChoices({
  required List<Group> groups,
  required Mode mode,
  String? preferred,
  String? finalTarget,
  Map<String, String> selected = const {},
}) {
  final map = {for (final g in groups) g.name: g};
  bool usable(Group g) => !g.hiddenOrFalse && g.name != 'GLOBAL';
  if (mode != Mode.global &&
      finalTarget != null &&
      !map.containsKey(finalTarget))
    return const NodeChoices(null, [], '', null);
  final root = mode == Mode.global
      ? map['GLOBAL']
      : map[finalTarget] ??
            (map[preferred]?.name != 'GLOBAL' ? map[preferred] : null) ??
            groups
                .where((g) => usable(g) && g.type == GroupType.Selector)
                .firstOrNull ??
            groups
                .where((g) => usable(g) && g.type.isComputedSelected)
                .firstOrNull;
  if (root == null) return const NodeChoices(null, [], '', null);
  bool matches(List<NodeStep> path) => path.every((s) {
    final g = map[s.group]!;
    if (s.target.isEmpty) return (selected[s.group] ?? '').isEmpty;
    return (g.now?.isNotEmpty == true ? g.now : selected[s.group]) == s.target;
  });
  final choices = <String, NodeChoice>{};
  void add(NodeChoice c) {
    if (!choices.containsKey(c.id) || matches(c.path)) choices[c.id] = c;
  }

  void walk(Group g, List<NodeStep> path, Set<String> seen) {
    if (seen.contains(g.name)) return;
    final visited = {...seen, g.name};
    if (g.type.isComputedSelected) {
      final choice = NodeChoice(
        Proxy(name: g.name, type: g.type.name),
        [...path, NodeStep(g.name, '')],
        automatic: true,
        testUrl: g.testUrl,
      );
      add(choice);
    }
    if (g.type != GroupType.Selector && !g.type.isComputedSelected) return;
    for (final p in g.all) {
      final next = [...path, NodeStep(g.name, p.name)];
      final nested = map[p.name];
      if (nested != null) {
        walk(nested, next, visited);
      } else if (isNetworkNode(p)) {
        final choice = NodeChoice(p, next, testUrl: g.testUrl);
        add(choice);
      }
    }
  }

  walk(root, [], {});
  String actual(String name, Set<String> seen) {
    if (seen.contains(name)) return '';
    final g = map[name];
    if (g == null) return name;
    final next = g.now?.isNotEmpty == true ? g.now! : selected[g.name] ?? '';
    return next.isEmpty ? '' : actual(next, {...seen, name});
  }

  final automatic = choices.values.where((c) => c.automatic).toList();
  final auto =
      automatic.where((c) => matches(c.path)).firstOrNull ??
      automatic.firstOrNull;
  final list = [
    if (auto != null) auto,
    ...choices.values.where((c) => !c.automatic),
  ];
  return NodeChoices(
    root.name,
    list,
    actual(root.name, {}),
    list.where((c) => matches(c.path)).firstOrNull?.id,
  );
}

extension on Group {
  bool get hiddenOrFalse => hidden ?? false;
}

/// Apply child groups first, expose the new route only when its root is ready.
/// Persistence belongs to the caller and runs only after this succeeds.
Future<void> applyNodePath({
  required List<NodeStep> path,
  required Map<String, String> previous,
  required Future<void> Function(NodeStep) apply,
  required bool Function() isCurrent,
  Future<void> Function()? confirm,
}) async {
  final changed = <NodeStep>[];
  try {
    for (final step in path.reversed) {
      if (!isCurrent()) throw StateError('Selection changed');
      changed.add(step);
      await apply(step);
    }
    if (!isCurrent()) throw StateError('Selection changed');
    await confirm?.call();
  } catch (_) {
    if (isCurrent()) {
      Object? rollbackError;
      for (final s in changed.reversed) {
        try {
          await apply(NodeStep(s.group, previous[s.group] ?? ''));
        } catch (e) {
          rollbackError = e;
        }
      }
      if (rollbackError != null) throw StateError('Node rollback failed');
    }
    rethrow;
  }
}

/// The core's default GLOBAL choice is DIRECT. Do not expose that as an
/// apparently active "all traffic" proxy; preserve valid advanced choices.
NodeChoice? globalModeChoice({
  required List<Group> groups,
  Map<String, String> selected = const {},
  String preferredActual = '',
}) {
  final global = groups.where((g) => g.name == 'GLOBAL').firstOrNull;
  if (global == null) return null;
  final target = global.now?.isNotEmpty == true
      ? global.now!
      : selected['GLOBAL'] ?? '';
  if (target.isNotEmpty && isNetworkNode(Proxy(name: target, type: '')))
    return null;
  final choices = buildNodeChoices(
    groups: groups,
    mode: Mode.global,
    selected: selected,
  ).choices;
  if (choices.isEmpty) throw StateError('No selectable global proxy');
  return choices
          .where((c) => !c.automatic && c.proxy.name == preferredActual)
          .firstOrNull ??
      choices.where((c) => c.automatic).firstOrNull ??
      choices.first;
}

String? defaultExitYaml(String text) {
  final decoded = loadYaml(text);
  if (decoded is! Map) return null;
  return defaultExit(decoded['rules'] as List? ?? []);
}
