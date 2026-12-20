import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:liquid_glass_widgets/liquid_glass_widgets.dart' as glass;
import 'package:shared_preferences/shared_preferences.dart';

import '../common/tool_strings.dart';
import '../common/raster_quality.dart';

/// One glass boundary per control; scrolling content remains opaque.
class NodeUnionGlass {
  static bool available = false;
  static final _revision = ValueNotifier(0);
  static bool _fallbackPending = false;
  static void handleRenderingError(Object error, StackTrace? stack) {
    if (!available ||
        _fallbackPending ||
        !RegExp(
          r'shader|fragmentprogram|imagefilter|unsupported.*filter',
          caseSensitive: false,
        ).hasMatch(error.toString()))
      return;
    _fallbackPending = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      available = false;
      _fallbackPending = false;
      _revision.value++;
    });
  }

  static final light = ValueNotifier(false);
  static final automaticLight = ValueNotifier(false);
  static final _rasterMonitor = RasterQualityMonitor();
  static void _watchPerformance(List<FrameTiming> timings) {
    if (light.value || automaticLight.value || !available) return;
    for (final frame in timings) {
      if (_rasterMonitor.add(
        raster: frame.rasterDuration,
        total: frame.totalSpan,
      )) {
        automaticLight.value = true;
        SchedulerBinding.instance.removeTimingsCallback(_watchPerformance);
        break;
      }
    }
  }

  static Future<void> initialize() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      light.value = prefs.getBool('nodeunion.glass.light') ?? false;
      await glass.LiquidGlassWidgets.initialize(
        enablePerformanceMonitor: false,
      ).timeout(const Duration(seconds: 5));
      available = true;
      SchedulerBinding.instance.addTimingsCallback(_watchPerformance);
    } catch (_) {
      available = false;
    }
  }

  static Future<void> setLight(bool value) async {
    light.value = value;
    await (await SharedPreferences.getInstance()).setBool(
      'nodeunion.glass.light',
      value,
    );
  }

  static bool get simple => light.value || automaticLight.value;
  static bool simpleFor(BuildContext context) {
    context.dependOnInheritedWidgetOfExactType<_GlassMode>();
    return simple ||
        MediaQuery.highContrastOf(context) ||
        MediaQuery.disableAnimationsOf(context);
  }

  static glass.GlassQuality qualityFor(BuildContext context) {
    context.dependOnInheritedWidgetOfExactType<_GlassMode>();
    return simpleFor(context) ? glass.GlassQuality.minimal : quality;
  }

  static glass.GlassQuality get quality => light.value || automaticLight.value
      ? glass.GlassQuality.minimal
      : glass.GlassQuality.standard;
}

class NodeUnionGlassRoot extends StatefulWidget {
  final Widget child;
  const NodeUnionGlassRoot({super.key, required this.child});
  @override
  State<NodeUnionGlassRoot> createState() => _NodeUnionGlassRootState();
}

class _NodeUnionGlassRootState extends State<NodeUnionGlassRoot> {
  final _contentKey = GlobalKey(debugLabel: 'NodeUnionAppContent');
  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: Listenable.merge([
      NodeUnionGlass.light,
      NodeUnionGlass.automaticLight,
      NodeUnionGlass._revision,
    ]),
    child: KeyedSubtree(key: _contentKey, child: widget.child),
    builder: (context, child) {
      if (!NodeUnionGlass.available) return child!;
      return _GlassMode(
        child: glass.LiquidGlassWidgets.wrap(
          brightnessResolver: Theme.maybeBrightnessOf,
          adaptiveQuality: true,
          adaptiveConfig: const glass.GlassAdaptiveScopeConfig(
            initialQuality: glass.GlassQuality.standard,
            maxQuality: glass.GlassQuality.standard,
            allowStepUp: false,
          ),
          theme: glass.GlassThemeData.simple(
            blur: 8,
            thickness: 20,
            quality: NodeUnionGlass.qualityFor(context),
          ),
          child: child!,
        ),
      );
    },
  );
}

class NodeUnionChrome extends StatelessWidget {
  final Widget child;
  final double radius;
  final bool opaque;
  const NodeUnionChrome({
    super.key,
    required this.child,
    this.radius = 24,
    this.opaque = false,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    final colors = Theme.of(context).colorScheme;
    if (!NodeUnionGlass.available ||
        NodeUnionGlass.simpleFor(context) ||
        opaque) {
      return Container(
        decoration: BoxDecoration(
          color: colors.surfaceContainer,
          borderRadius: BorderRadius.circular(radius),
        ),
        child: child,
      );
    }
    return glass.GlassContainer(
      settings: glass.LiquidGlassSettings(
        glassColor: colors.surface.withValues(alpha: .85),
        blur: 8,
        thickness: 20,
      ),
      quality: NodeUnionGlass.qualityFor(context),
      shape: glass.LiquidRoundedSuperellipse(borderRadius: radius),
      child: child,
    );
  }
}

class NodeUnionPage extends StatelessWidget {
  final Widget child;
  final bool nativeContent;
  const NodeUnionPage({
    super.key,
    required this.child,
    this.nativeContent = false,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    final surface = Theme.of(context).colorScheme.surface;
    // Pushed routes must paint their own backdrop, including glass fallbacks.
    if (!NodeUnionGlass.available ||
        NodeUnionGlass.simpleFor(context) ||
        nativeContent)
      return ColoredBox(color: surface, child: child);
    return ColoredBox(
      color: surface,
      child: glass.GlassPage(
        background: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Theme.of(context).colorScheme.primary.withValues(alpha: .08),
                Theme.of(context).colorScheme.surface,
                Theme.of(context).colorScheme.primary.withValues(alpha: .025),
              ],
            ),
          ),
        ),
        child: child,
      ),
    );
  }
}

class NodeUnionButton extends StatelessWidget {
  final Widget child;
  final VoidCallback? onPressed;
  final double height;
  const NodeUnionButton({
    super.key,
    required this.child,
    required this.onPressed,
    this.height = 56,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    if (!NodeUnionGlass.available || NodeUnionGlass.simpleFor(context))
      return SizedBox(
        height: height,
        child: FilledButton(
          style: FilledButton.styleFrom(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
          ),
          onPressed: onPressed,
          child: child,
        ),
      );
    return LayoutBuilder(
      builder: (context, constraints) => glass.GlassButton.custom(
        width: constraints.hasBoundedWidth ? constraints.maxWidth : 160,
        height: height,
        onTap: onPressed ?? () {},
        enabled: onPressed != null,
        quality: NodeUnionGlass.qualityFor(context),
        shape: const glass.LiquidRoundedSuperellipse(borderRadius: 20),
        child: DefaultTextStyle.merge(
          style: Theme.of(context).textTheme.labelLarge!,
          child: child,
        ),
      ),
    );
  }
}

class NodeUnionTabs extends StatelessWidget {
  final List<Widget> icons;
  final List<String> labels;
  final int selectedIndex;
  final ValueChanged<int> onSelected;
  const NodeUnionTabs({
    super.key,
    required this.icons,
    required this.labels,
    required this.selectedIndex,
    required this.onSelected,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    if (!NodeUnionGlass.available || NodeUnionGlass.simpleFor(context))
      return Padding(
        padding: const EdgeInsets.all(8),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(32),
          child: NavigationBarTheme(
            data: NavigationBarThemeData(
              height: 64,
              backgroundColor: Theme.of(
                context,
              ).colorScheme.surfaceContainerHigh,
              labelTextStyle: const WidgetStatePropertyAll(
                TextStyle(fontSize: 11),
              ),
            ),
            child: NavigationBar(
              selectedIndex: selectedIndex,
              onDestinationSelected: onSelected,
              destinations: [
                for (var i = 0; i < labels.length; i++)
                  NavigationDestination(
                    icon: icons[i],
                    label: labels[i],
                    tooltip: labels[i],
                  ),
              ],
            ),
          ),
        ),
      );
    return glass.GlassTabBar.bottom(
      tabs: [
        for (var i = 0; i < labels.length; i++)
          glass.GlassTab(
            icon: Tooltip(message: labels[i], child: icons[i]),
            label: labels[i],
          ),
      ],
      selectedIndex: selectedIndex,
      onTabSelected: onSelected,
      quality: NodeUnionGlass.qualityFor(context),
      backgroundQuality: NodeUnionGlass.qualityFor(context),
      horizontalPadding: 8,
      verticalPadding: 8,
      barHeight: 64,
      enableBlend: false,
      selectedIconColor: Theme.of(context).colorScheme.primary,
      selectedLabelColor: Theme.of(context).colorScheme.primary,
      selectedLabelStyle: const TextStyle(
        fontSize: 11,
        overflow: TextOverflow.ellipsis,
      ),
      unselectedLabelStyle: const TextStyle(
        fontSize: 11,
        overflow: TextOverflow.ellipsis,
      ),
    );
  }
}

class NodeUnionSegments extends StatelessWidget {
  final List<String> labels;
  final int selected;
  final ValueChanged<int> onSelected;
  const NodeUnionSegments({
    super.key,
    required this.labels,
    required this.selected,
    required this.onSelected,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    if (!NodeUnionGlass.available || NodeUnionGlass.simpleFor(context))
      return Wrap(
        spacing: 8,
        children: [
          for (var i = 0; i < labels.length; i++)
            ChoiceChip(
              label: Text(labels[i]),
              selected: selected == i,
              onSelected: (_) => onSelected(i),
            ),
        ],
      );
    return glass.GlassSegmentedControl(
      segments: labels
          .map((label) => glass.GlassSegment(label: label))
          .toList(),
      selectedIndex: selected,
      onSegmentSelected: onSelected,
      quality: NodeUnionGlass.qualityFor(context),
    );
  }
}

class NodeUnionSearch extends StatelessWidget {
  final TextEditingController controller;
  final ValueChanged<String> onChanged;
  final String placeholder;
  const NodeUnionSearch({
    super.key,
    required this.controller,
    required this.onChanged,
    required this.placeholder,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    if (!NodeUnionGlass.available || NodeUnionGlass.simpleFor(context))
      return TextField(
        controller: controller,
        onChanged: onChanged,
        decoration: InputDecoration(
          hintText: placeholder,
          prefixIcon: const Icon(Icons.search),
        ),
      );
    return glass.GlassSearchBar(
      controller: controller,
      onChanged: onChanged,
      placeholder: placeholder,
      quality: NodeUnionGlass.qualityFor(context),
    );
  }
}

class GlassQualitySetting extends StatelessWidget {
  const GlassQualitySetting({super.key});
  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: Listenable.merge([
      NodeUnionGlass.light,
      NodeUnionGlass.automaticLight,
    ]),
    builder: (context, _) => SwitchListTile.adaptive(
      secondary: const Icon(Icons.blur_on_rounded),
      title: Text(toolText('lightGlass')),
      subtitle: Text(
        toolText(
          NodeUnionGlass.automaticLight.value && !NodeUnionGlass.light.value
              ? 'glassAutomatic'
              : NodeUnionGlass.light.value
              ? 'glassMinimal'
              : 'glassStandard',
        ),
      ),
      value: NodeUnionGlass.light.value,
      onChanged: NodeUnionGlass.setLight,
    ),
  );
}

class _GlassMode extends InheritedNotifier<Listenable> {
  _GlassMode({required super.child})
    : super(
        notifier: Listenable.merge([
          NodeUnionGlass.light,
          NodeUnionGlass.automaticLight,
        ]),
      );
}

class NodeUnionToggle extends StatelessWidget {
  final bool value;
  final ValueChanged<bool>? onChanged;
  const NodeUnionToggle({
    super.key,
    required this.value,
    required this.onChanged,
  });
  @override
  Widget build(BuildContext context) {
    NodeUnionGlass.qualityFor(context);
    if (!NodeUnionGlass.available ||
        NodeUnionGlass.simpleFor(context) ||
        onChanged == null)
      return Switch.adaptive(value: value, onChanged: onChanged);
    return SizedBox(
      height: 48,
      child: Center(
        child: glass.GlassSwitch(
          value: value,
          onChanged: onChanged!,
          quality: NodeUnionGlass.qualityFor(context),
          activeColor: Theme.of(context).colorScheme.primary,
        ),
      ),
    );
  }
}
