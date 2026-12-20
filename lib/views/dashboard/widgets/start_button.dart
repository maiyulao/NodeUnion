import 'package:flutter/material.dart';
import '../../../widgets/nodeunion_glass.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/controller.dart';
import 'package:jichanglianmeng/providers/providers.dart';

class StartButton extends ConsumerWidget {
  final bool expanded;
  const StartButton({super.key, this.expanded = false});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final started = ref.watch(isStartProvider);
    final initialized = ref.watch(initProvider);
    final runTime = ref.watch(runTimeProvider);
    return AnimatedBuilder(
      animation: Listenable.merge([toolRuntime.phase, toolRuntime.busy]),
      builder: (context, _) {
        final phase = toolRuntime.phase.value;
        final activePhase = phase == ConnectionPhase.disconnected && started
            ? ConnectionPhase.connected
            : phase;
        final label = switch (activePhase) {
          ConnectionPhase.disconnected => 'disconnected',
          ConnectionPhase.preparing => 'preparing',
          ConnectionPhase.awaitingPermission => 'permission',
          ConnectionPhase.connecting => 'connecting',
          ConnectionPhase.connected => 'connected',
          ConnectionPhase.disconnecting => 'disconnecting',
          ConnectionPhase.failed => 'failed',
        };
        final busy =
            toolRuntime.transitioning ||
            !initialized ||
            toolRuntime.busy.value > 0;
        final button = NodeUnionButton(
          onPressed: busy
              ? null
              : () => appController.updateStatus(
                  toolRuntime.recoveryRequired ? false : !started,
                ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (busy)
                const SizedBox(
                  width: 22,
                  height: 22,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              else
                Icon(
                  started
                      ? Icons.stop_rounded
                      : Icons.power_settings_new_rounded,
                ),
              const SizedBox(width: 12),
              Flexible(
                child: Text(
                  busy
                      ? toolText(label)
                      : toolText(
                          started
                              ? 'disconnect'
                              : toolRuntime.recoveryRequired
                              ? 'retryRecovery'
                              : 'connect',
                        ),
                  maxLines: 2,
                  textAlign: TextAlign.center,
                ),
              ),
            ],
          ),
        );
        return Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              toolText(label),
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 12),
            button,
            if (started)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(
                  utils.getTimeText(runTime),
                  textAlign: TextAlign.center,
                ),
              ),
            ValueListenableBuilder<String?>(
              valueListenable: toolRuntime.failure,
              builder: (_, failure, _) => failure == null
                  ? const SizedBox.shrink()
                  : Padding(
                      padding: const EdgeInsets.only(top: 12),
                      child: Text(failure, textAlign: TextAlign.center),
                    ),
            ),
          ],
        );
      },
    );
  }
}
