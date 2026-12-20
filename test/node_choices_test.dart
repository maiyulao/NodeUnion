import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:jichanglianmeng/providers/providers.dart';
import 'package:jichanglianmeng/providers/tool.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/common/node_choices.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/models/models.dart';

Proxy node(String n) => Proxy(name: n, type: 'Shadowsocks');
Group group(
  String n,
  List<String> members, {
  String? now,
  GroupType type = GroupType.Selector,
}) => Group(name: n, type: type, now: now, all: members.map(node).toList());
void main() {
  test('unlock checks require a concrete proxied exit', () {
    expect(NodeChoice(node('Japan'), const []).canCheckUnlock, isTrue);
    expect(
      NodeChoice(node('Auto'), const [], automatic: true).canCheckUnlock,
      isFalse,
    );
    for (final type in ['Direct', 'Dns', 'Selector', 'LoadBalance', 'Reject']) {
      expect(
        NodeChoice(Proxy(name: 'alias', type: type), const []).canCheckUnlock,
        isFalse,
      );
    }
  });
  test('only two user modes; legacy direct becomes smart routing', () {
    expect(userModes, [Mode.rule, Mode.global]);
    expect(userMode(Mode.direct), Mode.rule);
  });
  test('final routing target wins over previously browsed groups', () {
    final s = buildNodeChoices(
      groups: [
        group('Other', ['B'], now: 'B'),
        group('Main', ['A', 'DIRECT', 'REJECT'], now: 'A'),
      ],
      mode: Mode.rule,
      preferred: 'Other',
      finalTarget: defaultExit(['DOMAIN,x,Other', 'MATCH,Main']),
    );
    expect(s.root, 'Main');
    expect(s.actualNode, 'A');
    expect(s.choices.map((c) => c.proxy.name), ['A']);
    expect(s.selectedId, 'node:A');
  });
  test('global mode uses GLOBAL and preserves selectable paths', () {
    final s = buildNodeChoices(
      groups: [
        group('GLOBAL', ['Main'], now: 'Main'),
        group('Main', ['A'], now: 'A'),
      ],
      mode: Mode.global,
    );
    expect(s.root, 'GLOBAL');
    expect(s.choices.single.path.map((s) => s.group), ['GLOBAL', 'Main']);
  });
  test('nested selectors flatten and keep the active duplicate path', () {
    final s = buildNodeChoices(
      groups: [
        group('Main', ['West', 'East'], now: 'East'),
        group('West', ['A'], now: 'A'),
        group('East', ['A', 'B'], now: 'A'),
      ],
      mode: Mode.rule,
      finalTarget: 'Main',
    );
    expect(s.choices.map((c) => c.proxy.name), ['A', 'B']);
    expect(s.choices.first.path.first.target, 'East');
    expect(s.selectedId, 'node:A');
  });
  test(
    'automatic groups expose auto plus manual nodes; clear pins to resume auto',
    () {
      final groups = [
        group('Main', ['Auto'], now: 'Auto'),
        group('Auto', ['A', 'B'], type: GroupType.URLTest, now: 'B'),
      ];
      final s = buildNodeChoices(groups: groups, mode: Mode.rule);
      expect(s.choices.map((c) => c.id), ['auto:Auto', 'node:A', 'node:B']);
      expect(s.actualNode, 'B');
      expect(s.selectedId, 'auto:Auto');
      expect(s.choices.first.path.last.target, '');
      final pinned = buildNodeChoices(
        groups: groups,
        mode: Mode.rule,
        selected: {'Auto': 'B'},
      );
      expect(pinned.selectedId, 'node:B');
    },
  );
  test('manual-only subscriptions do not invent automatic selection', () {
    expect(
      buildNodeChoices(
        groups: [
          group('Main', ['A']),
        ],
        mode: Mode.rule,
      ).choices.any((c) => c.automatic),
      false,
    );
  });
  test('special strategies remain advanced and cycles terminate', () {
    for (final type in [GroupType.LoadBalance, GroupType.Relay]) {
      expect(
        buildNodeChoices(
          groups: [
            group('Main', ['A'], type: type),
          ],
          mode: Mode.rule,
          finalTarget: 'Main',
        ).choices,
        isEmpty,
      );
    }
    final cycle = buildNodeChoices(
      groups: [
        group('Main', ['Loop', 'A']),
        group('Loop', ['Main']),
      ],
      mode: Mode.rule,
    );
    expect(cycle.choices.map((c) => c.proxy.name), ['A']);
    expect(buildNodeChoices(groups: [], mode: Mode.rule).choices, isEmpty);
  });
  test('non-group default exit cannot be mistaken for a different group', () {
    expect(
      buildNodeChoices(
        groups: [
          group('Main', ['A']),
        ],
        mode: Mode.rule,
        finalTarget: 'DIRECT',
      ).choices,
      isEmpty,
    );
  });
  test(
    'node choices and actual selection stay isolated to current subscription',
    () {
      final a = buildNodeChoices(
        groups: [
          group('Main', ['A'], now: 'A'),
        ],
        mode: Mode.rule,
      );
      final b = buildNodeChoices(
        groups: [
          group('Main', ['B'], now: 'B'),
        ],
        mode: Mode.rule,
        selected: {'Main': 'A'},
      );
      expect(a.actualNode, 'A');
      expect(b.actualNode, 'B');
      expect(b.choices.single.id, 'node:B');
    },
  );
  test('apply child first, rollback root then child after failure', () async {
    final writes = <String>[];
    await expectLater(
      applyNodePath(
        path: [const NodeStep('Root', 'Child'), const NodeStep('Child', 'B')],
        previous: {'Root': 'Old', 'Child': 'A'},
        isCurrent: () => true,
        apply: (s) async {
          writes.add('${s.group}:${s.target}');
          if (s.group == 'Root' && s.target == 'Child')
            throw StateError('failed');
        },
      ),
      throwsStateError,
    );
    expect(writes, ['Child:B', 'Root:Child', 'Root:Old', 'Child:A']);
  });
  test(
    'changing subscription aborts operation without writing old selections into new core',
    () async {
      var current = true;
      final writes = <String>[];
      await expectLater(
        applyNodePath(
          path: [const NodeStep('Root', 'Child'), const NodeStep('Child', 'B')],
          previous: {},
          isCurrent: () => current,
          apply: (s) async {
            writes.add(s.group);
            current = false;
          },
        ),
        throwsStateError,
      );
      expect(writes, ['Child']);
    },
  );
  test('a rollback failure is surfaced instead of reporting success', () async {
    await expectLater(
      applyNodePath(
        path: [const NodeStep('Main', 'B')],
        previous: {'Main': 'A'},
        isCurrent: () => true,
        apply: (s) async {
          throw StateError('offline');
        },
      ),
      throwsA(
        isA<StateError>().having(
          (e) => e.message,
          'message',
          'Node rollback failed',
        ),
      ),
    );
  });
  test(
    'failed confirmation rolls core selections back before persistence',
    () async {
      final writes = <String>[];
      await expectLater(
        applyNodePath(
          path: [const NodeStep('Main', 'B')],
          previous: {'Main': 'A'},
          isCurrent: () => true,
          apply: (s) async {
            writes.add(s.target);
          },
          confirm: () async {
            throw StateError('database write failed');
          },
        ),
        throwsStateError,
      );
      expect(writes, ['B', 'A']);
    },
  );
  test(
    'entering global mode replaces the core DIRECT default with the active node',
    () {
      final groups = [
        group('GLOBAL', ['DIRECT', 'Main'], now: 'DIRECT'),
        group('Main', ['A', 'B'], now: 'B'),
      ];
      final c = globalModeChoice(groups: groups, preferredActual: 'B')!;
      expect(c.proxy.name, 'B');
      expect(c.path.first.group, 'GLOBAL');
      expect(c.path.first.target, 'Main');
      expect(
        globalModeChoice(
          groups: [
            group('GLOBAL', ['Main'], now: 'Main'),
            groups.last,
          ],
        ),
        isNull,
      );
    },
  );
  test('all traffic cannot silently use direct when no proxy is available', () {
    expect(
      () => globalModeChoice(
        groups: [
          group('GLOBAL', ['DIRECT', 'REJECT'], now: 'DIRECT'),
        ],
      ),
      throwsStateError,
    );
  });
  test(
    'default exit is read from the applied YAML, including quoted rule entries',
    () {
      expect(
        defaultExitYaml(
          'rules:\n  - "DOMAIN,example.test,Other"\n  - "MATCH,Main"\n',
        ),
        'Main',
      );
      expect(defaultExitYaml('proxies: []'), isNull);
    },
  );
  test(
    'ordinary UI waits for applied configuration and hides another subscription nodes',
    () async {
      var profile = const Profile(id: 1, autoUpdateDuration: Duration(days: 1));
      final container = ProviderContainer(
        overrides: [
          currentProfileProvider.overrideWith((ref) => profile),
          groupsProvider.overrideWithBuild(
            (ref, notifier) => [
              group('Main', ['A'], now: 'A'),
            ],
          ),
          defaultNodeTargetProvider.overrideWith((ref) async => 'Main'),
        ],
      );
      final subscription = container.listen(nodeChoicesProvider, (_, _) {});
      try {
        await container.read(defaultNodeTargetProvider.future);
        expect(container.read(nodeChoicesProvider).choices, isEmpty);
        container.read(appliedNodeConfigProvider.notifier).publish(1);
        expect(container.read(nodeChoicesProvider).actualNode, 'A');
        profile = profile.copyWith(id: 2);
        container.invalidate(currentProfileProvider);
        expect(container.read(nodeChoicesProvider).choices, isEmpty);
        container.read(groupsProvider.notifier).value = [
          group('Main', ['B'], now: 'B'),
        ];
        container.read(appliedNodeConfigProvider.notifier).publish(2);
        expect(container.read(nodeChoicesProvider).actualNode, 'B');
      } finally {
        subscription.close();
        container.dispose();
      }
    },
  );
}
