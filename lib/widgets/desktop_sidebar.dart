import 'package:flutter/material.dart';
import 'nodeunion_glass.dart';

/// A flat surface fills the whole sidebar, including areas outside highlights.
class NodeUnionDesktopSidebar extends StatelessWidget {
  final List<Widget> icons;
  final List<String> labels;
  final int selected;
  final bool expanded;
  final Widget header;
  final ValueChanged<int> onSelected;
  const NodeUnionDesktopSidebar({
    super.key,
    required this.icons,
    required this.labels,
    required this.selected,
    required this.expanded,
    required this.header,
    required this.onSelected,
  });
  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return Container(
      width: expanded ? 176 : 72,
      decoration: BoxDecoration(
        color: colors.surfaceContainerLow,
        border: Border(
          right: BorderSide(color: colors.outlineVariant.withValues(alpha: .4)),
        ),
      ),
      child: Column(
        children: [
          header,
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
              itemCount: labels.length,
              separatorBuilder: (_, _) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final active = selected == index;
                final content = Semantics(
                  selected: active,
                  button: true,
                  label: labels[index],
                  child: Tooltip(
                    message: labels[index],
                    child: Material(
                      color: Colors.transparent,
                      borderRadius: BorderRadius.circular(14),
                      clipBehavior: Clip.antiAlias,
                      child: InkWell(
                        onTap: () => onSelected(index),
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(minHeight: 52),
                          child: Padding(
                            padding: EdgeInsets.symmetric(
                              horizontal: expanded ? 12 : 0,
                              vertical: 12,
                            ),
                            child: IconTheme(
                              data: IconThemeData(
                                size: 23,
                                color: active
                                    ? colors.primary
                                    : colors.onSurfaceVariant,
                              ),
                              child: Row(
                                mainAxisAlignment: expanded
                                    ? MainAxisAlignment.start
                                    : MainAxisAlignment.center,
                                children: [
                                  icons[index],
                                  if (expanded) ...[
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Text(
                                        labels[index],
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: Theme.of(context)
                                            .textTheme
                                            .labelLarge
                                            ?.copyWith(
                                              color: active
                                                  ? colors.primary
                                                  : colors.onSurface,
                                              fontWeight: active
                                                  ? FontWeight.w700
                                                  : FontWeight.w500,
                                            ),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                );
                return active
                    ? DecoratedBox(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: colors.primary.withValues(alpha: .15),
                          ),
                        ),
                        child: NodeUnionChrome(radius: 14, child: content),
                      )
                    : content;
              },
            ),
          ),
        ],
      ),
    );
  }
}
