import '../../enum/enum.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../common/common.dart';
import '../../common/node_choices.dart';
import '../../controller.dart';
import '../../providers/providers.dart';
import '../../providers/tool.dart';
import '../../widgets/widgets.dart';
import '../../widgets/tool_card.dart';
import '../../core/controller.dart';
import 'unlock.dart';
import 'common.dart';
import 'proxies.dart';

class ProxiesView extends ConsumerStatefulWidget {
  const ProxiesView({super.key});
  @override
  ConsumerState<ProxiesView> createState() => _ProxiesViewState();
}

class _ProxiesViewState extends ConsumerState<ProxiesView> {
  @override
  void initState() {
    super.initState();
    ref.listenManual(currentProfileIdProvider, (prev, next) {
      if (prev == next) return;
      search.clear();
      setState(() {
        query = '';
        region = null;
      });
    });
  }

  final search = TextEditingController();
  @override
  void dispose() {
    search.dispose();
    super.dispose();
  }

  String query = '';
  String? region;
  bool choosing = false;
  bool testing = false;
  Future<void> select(NodeChoice choice, int profileId, Mode mode) async {
    if (choosing) return;
    setState(() => choosing = true);
    try {
      await appController.chooseNode(choice, profileId: profileId, mode: mode);
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(toolText('nodeFailed'))));
      }
    } finally {
      if (mounted) setState(() => choosing = false);
    }
  }

  void showUnlock(String node, int profileId) {
    showDialog<void>(
      context: context,
      builder: (_) => UnlockDialog(
        node: node,
        check: (name) async {
          if (!mounted || ref.read(currentProfileIdProvider) != profileId) {
            return {};
          }
          return coreController.testUnlock(name);
        },
      ),
    );
  }

  void advanced() => BaseNavigator.push(context, const AdvancedProxiesView());
  @override
  Widget build(BuildContext context) {
    final state = ref.watch(nodeChoicesProvider);
    final loading = ref.watch(defaultNodeTargetProvider).isLoading;
    final profile = ref.watch(currentProfileProvider);
    final mode = ref.watch(patchClashConfigProvider.select((c) => c.mode));
    final nodes = state.choices.where((n) => !n.automatic).toList();
    final automatic = state.choices.where((n) => n.automatic).toList();
    final regions = nodes.map((n) => proxyRegion(n.proxy.name)).toSet().toList()
      ..sort();
    final activeRegion = regions.contains(region) ? region : null;
    final visible = nodes
        .where(
          (n) =>
              n.proxy.name.toLowerCase().contains(query.toLowerCase()) &&
              (activeRegion == null ||
                  proxyRegion(n.proxy.name) == activeRegion),
        )
        .toList();
    return CommonScaffold(
      title: toolText('nodes'),
      actions: [
        TextButton.icon(
          onPressed: testing || choosing || nodes.isEmpty
              ? null
              : () async {
                  setState(() => testing = true);
                  try {
                    // Bound concurrency instead of starting every request in a long list.
                    for (var i = 0; i < visible.length; i += 8) {
                      if (!mounted ||
                          ref.read(currentProfileProvider)?.id != profile?.id) {
                        break;
                      }
                      await Future.wait(
                        visible
                            .skip(i)
                            .take(8)
                            .map((n) => proxyDelayTest(n.proxy, n.testUrl)),
                      );
                    }
                  } finally {
                    if (mounted) setState(() => testing = false);
                  }
                },
          icon: testing
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : const Icon(Icons.speed_rounded),
          label: Text(toolText('testLatency')),
        ),
      ],
      body: Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1000),
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
                child: ToolCard(
                  child: Row(
                    children: [
                      const Icon(Icons.public_rounded),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              toolText('defaultNode'),
                              style: Theme.of(context).textTheme.labelMedium,
                            ),
                            const SizedBox(height: 4),
                            Text(
                              state.actualNode.isEmpty ? '—' : state.actualNode,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: NodeUnionSearch(
                  controller: search,
                  onChanged: (s) => setState(() => query = s),
                  placeholder: appLocalizations.search,
                ),
              ),
              if (regions.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 20,
                    vertical: 12,
                  ),
                  child: SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        ChoiceChip(
                          label: Text(toolText('allRegions')),
                          selected: activeRegion == null,
                          onSelected: (_) => setState(() => region = null),
                        ),
                        for (final r in regions)
                          Padding(
                            padding: const EdgeInsets.only(left: 8),
                            child: ChoiceChip(
                              label: Text(r),
                              selected: r == activeRegion,
                              onSelected: (_) => setState(() => region = r),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              Expanded(
                child: loading
                    ? const Center(child: CircularProgressIndicator())
                    : state.choices.isEmpty
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                toolText(
                                  profile == null
                                      ? 'emptyHint'
                                      : 'simpleUnavailable',
                                ),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: 12),
                              TextButton(
                                onPressed: profile == null
                                    ? appController.toProfiles
                                    : advanced,
                                child: Text(
                                  toolText(
                                    profile == null
                                        ? 'subscriptions'
                                        : 'proxyRules',
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                        itemCount: automatic.length + visible.length,
                        itemBuilder: (context, index) {
                          final n = index < automatic.length
                              ? automatic[index]
                              : visible[index - automatic.length];
                          final selected = state.selectedId == n.id;
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Material(
                              color: selected
                                  ? Theme.of(
                                      context,
                                    ).colorScheme.primaryContainer
                                  : Theme.of(
                                      context,
                                    ).colorScheme.surfaceContainerLow,
                              borderRadius: BorderRadius.circular(16),
                              clipBehavior: Clip.antiAlias,
                              child: ListTile(
                                enabled: !choosing,
                                leading: n.automatic
                                    ? const Icon(Icons.auto_awesome_rounded)
                                    : !n.canCheckUnlock
                                    ? const Icon(Icons.language_rounded)
                                    : IconButton(
                                        tooltip: toolText('unlock'),
                                        icon: const Icon(
                                          Icons.lock_open_rounded,
                                        ),
                                        onPressed: choosing || profile == null
                                            ? null
                                            : () => showUnlock(
                                                n.proxy.name,
                                                profile.id,
                                              ),
                                      ),
                                title: Text(
                                  n.automatic
                                      ? toolText('automatic')
                                      : n.proxy.name,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                subtitle: n.automatic
                                    ? Text(
                                        selected
                                            ? '${toolText('defaultNode')}: ${state.actualNode}'
                                            : toolText('autoHint'),
                                      )
                                    : null,
                                trailing: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    if (!n.automatic) _NodeLatency(choice: n),
                                    const SizedBox(width: 12),
                                    Icon(
                                      selected
                                          ? Icons.check_circle_rounded
                                          : Icons
                                                .radio_button_unchecked_rounded,
                                    ),
                                  ],
                                ),
                                onTap: profile == null
                                    ? null
                                    : () => select(n, profile.id, mode),
                              ),
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NodeLatency extends ConsumerWidget {
  final NodeChoice choice;
  const _NodeLatency({required this.choice});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final delay = ref.watch(
      getDelayProvider(
        proxyName: choice.proxy.name,
        testUrl: appController.getRealTestUrl(choice.testUrl),
      ),
    );
    if (delay == null) return const SizedBox.shrink();
    return Text(
      delay == 0
          ? '…'
          : delay < 0
          ? toolText('latencyTimeout')
          : '$delay ms',
    );
  }
}
