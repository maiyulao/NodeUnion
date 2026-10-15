import 'package:flutter/material.dart';

class ToolCard extends StatelessWidget {
  final Widget child;
  final bool prominent;
  const ToolCard({super.key, required this.child, this.prominent = false});

  static Color foregroundFor(Color background, Color preferred) {
    final a = background.computeLuminance() + .05;
    final b = preferred.computeLuminance() + .05;
    if ((a > b ? a / b : b / a) >= 4.5) return preferred;
    return background.computeLuminance() > .179 ? Colors.black : Colors.white;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final background = prominent
        ? colors.primaryContainer
        : colors.surfaceContainerLow;
    final foreground = foregroundFor(
      background,
      prominent ? colors.onPrimaryContainer : colors.onSurface,
    );
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: colors.outlineVariant.withValues(alpha: .45)),
      ),
      child: Theme(
        data: theme.copyWith(
          textTheme: theme.textTheme.apply(
            bodyColor: foreground,
            displayColor: foreground,
          ),
          listTileTheme: theme.listTileTheme.copyWith(
            textColor: foreground,
            iconColor: foreground,
          ),
          iconTheme: theme.iconTheme.copyWith(color: foreground),
        ),
        child: DefaultTextStyle.merge(
          style: TextStyle(color: foreground),
          child: child,
        ),
      ),
    );
  }
}
