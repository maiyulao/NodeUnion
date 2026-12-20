import 'package:flutter/material.dart';

import '../../common/tool_strings.dart';

class UnlockDialog extends StatefulWidget {
  const UnlockDialog({super.key, required this.node, required this.check});

  final String node;
  final Future<Map<String, String>> Function(String) check;

  @override
  State<UnlockDialog> createState() => _UnlockDialogState();
}

class _UnlockDialogState extends State<UnlockDialog> {
  Map<String, String>? report;

  @override
  void initState() {
    super.initState();
    run();
  }

  Future<void> run() async {
    setState(() => report = null);
    Map<String, String> data;
    try {
      data = await widget.check(widget.node);
    } catch (_) {
      data = {};
    }
    if (mounted) setState(() => report = data);
  }

  Widget row(String name) {
    final status = report?[name];
    final colors = Theme.of(context).colorScheme;
    final (icon, color) = switch (status) {
      'likely' => (Icons.check_circle_outline, colors.primary),
      'restricted' => (Icons.block, colors.error),
      'reachable' => (Icons.language, colors.secondary),
      _ => (Icons.help_outline, colors.onSurfaceVariant),
    };
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, size: 18, color: color),
          const SizedBox(width: 8),
          Expanded(child: Text(name)),
          Flexible(
            child: Text(
              toolText('unlock_${status ?? 'unknown'}'),
              textAlign: TextAlign.end,
              style: TextStyle(color: color),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final data = report;
    final exit = data?['exit'] ?? '';
    final text = Theme.of(context).textTheme;
    return AlertDialog(
      scrollable: true,
      title: Text(toolText('unlock')),
      content: SizedBox(
        width: 380,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(widget.node, style: text.titleSmall),
            const SizedBox(height: 12),
            if (data == null) ...[
              const LinearProgressIndicator(),
              const SizedBox(height: 12),
              Text(toolText('unlockChecking')),
            ] else if (data.isEmpty)
              Text(toolText('unlockFailed'))
            else ...[
              SelectableText(
                "${toolText('unlockExit')} · ${exit.contains('.') || exit.contains(':') ? exit : toolText('unlock_unknown')}",
              ),
              const Divider(height: 24),
              row('Netflix'),
              row('YouTube Premium'),
              row('Disney+'),
              const Divider(height: 24),
              row('ChatGPT'),
              row('Claude'),
              row('Gemini'),
            ],
            const SizedBox(height: 12),
            Text(toolText('unlockHint'), style: text.bodySmall),
          ],
        ),
      ),
      actions: [
        if (data != null)
          TextButton(onPressed: run, child: Text(toolText('unlockRetry'))),
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: Text(MaterialLocalizations.of(context).closeButtonLabel),
        ),
      ],
    );
  }
}
