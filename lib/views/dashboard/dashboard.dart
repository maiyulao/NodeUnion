import '../../common/node_choices.dart';
import '../../providers/tool.dart';
import 'package:jichanglianmeng/models/models.dart';
import 'package:jichanglianmeng/common/admob.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/controller.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/manager/ad_manager.dart';
import 'package:jichanglianmeng/providers/providers.dart';
import 'package:jichanglianmeng/widgets/widgets.dart';
import 'package:jichanglianmeng/widgets/tool_card.dart';
import 'package:jichanglianmeng/views/profiles/add.dart';
import 'diagnostics.dart';
import 'widgets/start_button.dart';

class DashboardView extends ConsumerWidget {
  const DashboardView({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profile = ref.watch(currentProfileProvider);
    final choices = ref.watch(nodeChoicesProvider);
    final mode = userMode(
      ref.watch(patchClashConfigProvider.select((v) => v.mode)),
    );
    final node = choices.actualNode;
    final theme = Theme.of(context);
    final heroForeground = ToolCard.foregroundFor(
      theme.colorScheme.primaryContainer,
      theme.colorScheme.onPrimaryContainer,
    );
    return CommonScaffold(
      title: toolText('connect'),
      actions: [
        IconButton(
          tooltip: toolText('diagnostics'),
          icon: const Icon(Icons.monitor_heart_outlined),
          onPressed: () =>
              BaseNavigator.push(context, const DiagnosticDashboardView()),
        ),
      ],
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Align(
          alignment: Alignment.topCenter,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 880),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Image.asset(
                      'assets/images/icon.png',
                      width: 44,
                      height: 44,
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'NodeUnion',
                            style: theme.textTheme.headlineSmall?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          Text(
                            toolText('intro'),
                            style: theme.textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                if (profile == null)
                  ToolCard(
                    prominent: true,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.add_link, size: 40),
                        const SizedBox(height: 16),
                        Text(
                          toolText('empty'),
                          style: theme.textTheme.headlineSmall?.copyWith(
                            color: heroForeground,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          toolText('emptyHint'),
                          style: TextStyle(color: heroForeground),
                        ),
                        const SizedBox(height: 20),
                        Wrap(
                          spacing: 12,
                          runSpacing: 12,
                          children: [
                            FilledButton.icon(
                              onPressed: () => showProfileImport(context),
                              icon: const Icon(Icons.add_link),
                              label: Text(toolText('import')),
                            ),
                            OutlinedButton.icon(
                              onPressed: () =>
                                  appController.addProfileFormFile(),
                              icon: const Icon(Icons.upload_file),
                              label: Text(toolText('local')),
                            ),
                          ],
                        ),
                      ],
                    ),
                  )
                else ...[
                  ToolCard(
                    prominent: true,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text(
                          profile.realLabel,
                          style: theme.textTheme.titleLarge?.copyWith(
                            color: heroForeground,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 8),
                        ListTile(
                          contentPadding: EdgeInsets.zero,
                          leading: const Icon(Icons.route_outlined),
                          title: Text(
                            node.isEmpty ? '—' : node,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          subtitle: Text(toolText('defaultNode')),
                          trailing: const Icon(Icons.chevron_right),
                          onTap: () => appController.toPage(PageLabel.proxies),
                        ),
                        const SizedBox(height: 16),
                        const StartButton(expanded: true),
                        const SizedBox(height: 12),
                        Text(
                          toolText('networkHint'),
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: heroForeground,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  NodeUnionSegments(
                    labels: [toolText('smartMode'), toolText('allMode')],
                    selected: userModes.indexOf(mode),
                    onSelected: (index) =>
                        appController.changeMode(userModes[index]),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    toolText(mode == Mode.rule ? 'smartHint' : 'allHint'),
                    style: theme.textTheme.bodySmall,
                  ),
                  const SizedBox(height: 16),
                  const _SessionUsageCard(),
                  if (profile.type == ProfileType.url) ...[
                    const SizedBox(height: 16),
                    ToolCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            toolText('subscriptionUsage'),
                            style: theme.textTheme.titleMedium,
                          ),
                          const SizedBox(height: 12),
                          SubscriptionInfoView(
                            subscriptionInfo: profile.subscriptionInfo,
                          ),
                          Text(
                            profile.lastUpdateDate?.lastUpdateTimeDesc ??
                                toolText('unknown'),
                            style: theme.textTheme.bodySmall,
                          ),
                          const SizedBox(height: 8),
                          TextButton.icon(
                            onPressed: () => appController.safeRun(
                              () => appController.updateProfile(
                                profile,
                                showLoading: true,
                              ),
                            ),
                            icon: const Icon(Icons.sync),
                            label: Text(appLocalizations.sync),
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
                if (AdMobConfig.isSupportedPlatform &&
                    ref.watch(canRequestAdsProvider)) ...[
                  const SizedBox(height: 24),
                  Text(
                    toolText('advertisement'),
                    style: theme.textTheme.labelSmall,
                  ),
                  const SizedBox(height: 8),
                  const AdNativeCard(),
                ],
                const SizedBox(height: 24),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SessionUsageCard extends ConsumerWidget {
  const _SessionUsageCard();
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final traffic = ref.watch(trafficsProvider).list;
    final total = ref.watch(totalTrafficProvider);
    return ToolCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            toolText('sessionUsage'),
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 28,
            runSpacing: 12,
            children: [
              Text(
                '↑ ${traffic.isEmpty ? '0 B' : traffic.last.up.traffic.show}/s',
              ),
              Text(
                '↓ ${traffic.isEmpty ? '0 B' : traffic.last.down.traffic.show}/s',
              ),
              Text(
                '${toolText('sessionUsage')}: ${(total.up + total.down).traffic.show}',
              ),
            ],
          ),
        ],
      ),
    );
  }
}
