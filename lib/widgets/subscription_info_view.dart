import 'package:flutter/material.dart';
import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/models/models.dart';

class SubscriptionInfoView extends StatelessWidget {
  final SubscriptionInfo? subscriptionInfo;
  const SubscriptionInfoView({super.key, this.subscriptionInfo});
  @override
  Widget build(BuildContext context) {
    final info = subscriptionInfo;
    final knownTotal = info != null && info.total > 0;
    final used = info == null ? 0 : info.upload + info.download;
    final expires = info != null && info.expire > 0
        ? DateTime.fromMillisecondsSinceEpoch(info.expire * 1000).show
        : toolText('unknown');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (knownTotal) ...[
          LinearProgressIndicator(
            value: (used / info.total).clamp(0.0, 1.0),
            minHeight: 6,
          ),
          const SizedBox(height: 8),
        ],
        Text(
          '${knownTotal ? '${used.traffic.show} / ${info.total.traffic.show}' : toolText('unknown')} · $expires',
          style: Theme.of(context).textTheme.bodySmall,
        ),
        const SizedBox(height: 4),
      ],
    );
  }
}
