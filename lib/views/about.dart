import 'dart:async';

import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/controller.dart';
import 'package:jichanglianmeng/providers/config.dart';
import 'package:jichanglianmeng/state.dart';
import 'package:jichanglianmeng/widgets/list.dart';
import 'package:jichanglianmeng/widgets/scaffold.dart';
import 'package:jichanglianmeng/widgets/widgets.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AboutView extends StatelessWidget {
  const AboutView({super.key});

  List<Widget> _buildMoreSection(BuildContext context) {
    return generateSection(
      separated: false,
      title: appLocalizations.more,
      items: [
        ValueListenableBuilder<bool>(
          valueListenable: appController.checkingForUpdate,
          builder: (_, checking, _) => ListItem(
            title: Text(appLocalizations.checkUpdate),
            trailing: checking
                ? const SizedBox.square(
                    dimension: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : null,
            onTap: () => appController.checkForUpdate(),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final items = [
      ListTile(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Consumer(
              builder: (_, ref, _) {
                return _DeveloperModeDetector(
                  child: Wrap(
                    spacing: 16,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(12),
                        child: Image.asset(
                          'assets/images/icon.png',
                          width: 64,
                          height: 64,
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            globalState.packageInfo.appName,
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          Text(
                            globalState.packageInfo.version,
                            style: Theme.of(context).textTheme.labelLarge,
                          ),
                        ],
                      ),
                    ],
                  ),
                  onEnterDeveloperMode: () {
                    ref
                        .read(appSettingProvider.notifier)
                        .update((state) => state.copyWith(developerMode: true));
                    context.showNotifier(
                      appLocalizations.developerModeEnableTip,
                    );
                  },
                );
              },
            ),
            const SizedBox(height: 24),
            Text(
              appLocalizations.desc,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
      const SizedBox(height: 12),
      ...generateSection(
        title: 'NodeUnion',
        items: [
          ListItem(
            title: Text(toolText('project')),
            trailing: const Icon(Icons.launch),
            onTap: () =>
                globalState.openUrl('https://github.com/$forkRepository'),
          ),
          ListItem(
            title: Text(toolText('community')),
            trailing: const Icon(Icons.launch),
            onTap: () => globalState.openUrl(forkTelegramUrl),
          ),
          ListItem(
            title: Text(toolText('licenses')),
            leading: const Icon(Icons.code),
            onTap: () => BaseNavigator.push(context, const OpenSourceView()),
          ),
        ],
      ),
      ..._buildMoreSection(context),
    ];
    return BaseScaffold(
      title: appLocalizations.about,
      body: Padding(
        padding: kMaterialListPadding.copyWith(top: 16, bottom: 16),
        child: generateListView(items),
      ),
    );
  }
}

class OpenSourceView extends StatelessWidget {
  const OpenSourceView({super.key});
  @override
  Widget build(BuildContext context) => BaseScaffold(
    title: toolText('licenses'),
    body: ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ListTile(
          leading: const Icon(Icons.description_outlined),
          title: Text(toolText('sourceNotices')),
          onTap: () => BaseNavigator.push(context, const SourceNoticesView()),
        ),
        ListTile(
          title: Text(toolText('licenses')),
          trailing: const Icon(Icons.chevron_right),
          onTap: () => showLicensePage(
            context: context,
            applicationName: appName,
            applicationVersion: globalState.packageInfo.version,
          ),
        ),
      ],
    ),
  );
}

class _DeveloperModeDetector extends StatefulWidget {
  final Widget child;
  final VoidCallback onEnterDeveloperMode;

  const _DeveloperModeDetector({
    required this.child,
    required this.onEnterDeveloperMode,
  });

  @override
  State<_DeveloperModeDetector> createState() => _DeveloperModeDetectorState();
}

class _DeveloperModeDetectorState extends State<_DeveloperModeDetector> {
  int _counter = 0;
  Timer? _timer;

  void _handleTap() {
    _counter++;
    if (_counter >= 5) {
      widget.onEnterDeveloperMode();
      _resetCounter();
    } else {
      _timer?.cancel();
      _timer = Timer(Duration(seconds: 1), _resetCounter);
    }
  }

  void _resetCounter() {
    _counter = 0;
    _timer?.cancel();
    _timer = null;
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(onTap: _handleTap, child: widget.child);
  }
}

class SourceNoticesView extends StatelessWidget {
  const SourceNoticesView({super.key});
  @override
  Widget build(BuildContext context) => BaseScaffold(
    title: toolText('sourceNotices'),
    body: FutureBuilder<String>(
      future: DefaultAssetBundle.of(
        context,
      ).loadString('assets/licenses/upstream-notices.txt'),
      builder: (context, snapshot) => SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: SelectableText(snapshot.data ?? '…'),
      ),
    ),
  );
}
