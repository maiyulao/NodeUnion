import '../config/rules.dart';
import 'package:jichanglianmeng/providers/tool.dart';
import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/models/common.dart';
import 'package:jichanglianmeng/models/state.dart';
import 'package:jichanglianmeng/providers/providers.dart';
import 'package:jichanglianmeng/views/proxies/list.dart';
import 'package:jichanglianmeng/views/proxies/providers.dart';
import 'package:jichanglianmeng/widgets/widgets.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'setting.dart';
import 'tab.dart';

class AdvancedProxiesView extends ConsumerStatefulWidget {
  const AdvancedProxiesView({super.key});

  @override
  ConsumerState<AdvancedProxiesView> createState() => _ProxiesViewState();
}

class _ProxiesViewState extends ConsumerState<AdvancedProxiesView> {
  final GlobalKey<CommonScaffoldState> _scaffoldKey = GlobalKey();
  final GlobalKey<ProxiesTabViewState> _proxiesTabKey = GlobalKey();
  bool _hasProviders = false;
  bool _isTab = false;

  List<Widget> _buildActions() {
    return [
      IconButton(
        tooltip: appLocalizations.addedRules,
        icon: const Icon(Icons.rule_rounded),
        onPressed: () => BaseNavigator.push(context, const AddedRulesView()),
      ),
      if (_isTab)
        IconButton(
          onPressed: () {
            _proxiesTabKey.currentState?.scrollToGroupSelected();
          },
          icon: Icon(Icons.adjust, weight: 1),
        ),
      CommonPopupBox(
        targetBuilder: (open) {
          return IconButton(
            onPressed: () {
              final isMobile = ref.read(isMobileViewProvider);
              open(offset: Offset(0, isMobile ? 0 : 20));
            },
            icon: Icon(Icons.more_vert),
          );
        },
        popup: CommonPopupMenu(
          items: [
            PopupMenuItemData(
              icon: Icons.tune,
              label: appLocalizations.settings,
              onPressed: () {
                showSheet(
                  context: context,
                  props: SheetProps(isScrollControlled: true),
                  builder: (_, type) {
                    return AdaptiveSheetScaffold(
                      type: type,
                      body: const ProxiesSetting(),
                      title: appLocalizations.settings,
                    );
                  },
                );
              },
            ),
            if (_hasProviders)
              PopupMenuItemData(
                icon: Icons.poll_outlined,
                label: appLocalizations.providers,
                onPressed: () {
                  showExtend(
                    context,
                    builder: (_, type) {
                      return ProvidersView(type: type);
                    },
                  );
                },
              ),
          ],
        ),
      ),
    ];
  }

  Widget? _buildFAB() {
    return _isTab
        ? DelayTestButton(
            onClick: () async {
              await _proxiesTabKey.currentState?.delayTestCurrentGroup();
            },
          )
        : null;
  }

  void _onSearch(String value) {
    ref.read(queryProvider(QueryTag.proxies).notifier).value = value;
  }

  @override
  void initState() {
    super.initState();
    ref.listenManual(providersProvider.select((state) => state.isNotEmpty), (
      prev,
      next,
    ) {
      if (prev != next) {
        setState(() {
          _hasProviders = next;
        });
      }
    }, fireImmediately: true);
    ref.listenManual(
      proxiesStyleSettingProvider.select(
        (state) => state.type == ProxiesType.tab,
      ),
      (prev, next) {
        if (prev != next) {
          setState(() {
            _isTab = next;
          });
        }
      },
      fireImmediately: true,
    );
    ref.listenManual(
      currentPageLabelProvider.select((state) => state == PageLabel.proxies),
      (prev, next) {
        if (prev != next && next == false) {
          _scaffoldKey.currentState?.handleExitSearching();
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final proxiesType = ref.watch(
      proxiesStyleSettingProvider.select((state) => state.type),
    );
    final isLoading = ref.watch(loadingProvider(LoadingTag.proxies));
    return CommonScaffold(
      key: _scaffoldKey,
      isLoading: isLoading,
      resizeToAvoidBottomInset: false,
      floatingActionButton: _buildFAB(),
      actions: _buildActions(),
      title: toolText('proxyRules'),
      searchState: AppBarSearchState(onSearch: _onSearch),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: Consumer(
              builder: (context, ref, _) {
                final groups = ref.watch(currentGroupsStateProvider).value;
                final name = ref
                    .watch(currentProfileProvider)
                    ?.currentGroupName;
                final group =
                    groups.where((g) => g.name == name).firstOrNull ??
                    groups.firstOrNull;
                final selected = group == null
                    ? '—'
                    : ref
                          .watch(realSelectedProxyStateProvider(group.name))
                          .proxyName;
                return Text(
                  group == null
                      ? toolText('noNodes')
                      : '${group.name} · ${groupModeText(group.type.name)} · $selected',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.bodySmall,
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Consumer(
              builder: (context, ref, _) {
                final groups = ref.watch(currentGroupsStateProvider).value;
                final regions =
                    groups
                        .expand((g) => g.all)
                        .map((p) => proxyRegion(p.name))
                        .toSet()
                        .toList()
                      ..sort();
                final selected = ref.watch(nodeRegionProvider);
                return SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(toolText('allRegions')),
                          selected: selected == null,
                          onSelected: (_) => ref
                              .read(nodeRegionProvider.notifier)
                              .select(null),
                        ),
                      ),
                      for (final region in regions)
                        Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            label: Text(region),
                            selected: selected == region,
                            onSelected: (_) => ref
                                .read(nodeRegionProvider.notifier)
                                .select(region),
                          ),
                        ),
                    ],
                  ),
                );
              },
            ),
          ),
          Expanded(
            child: switch (proxiesType) {
              ProxiesType.tab => ProxiesTabView(key: _proxiesTabKey),
              ProxiesType.list => const ProxiesListView(),
            },
          ),
        ],
      ),
    );
  }
}
