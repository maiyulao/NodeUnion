import 'connection_operation.dart';
import 'legacy_brand.dart';
import 'package:flutter/foundation.dart';

enum ConnectionPhase {
  disconnected,
  preparing,
  awaitingPermission,
  connecting,
  connected,
  disconnecting,
  failed,
}

class ToolRuntime {
  final phase = ValueNotifier(ConnectionPhase.disconnected);
  final failure = ValueNotifier<String?>(null);
  final busy = ValueNotifier(0);
  bool ready = false;
  bool recoveryRequired = false;
  ConnectionOperation? operation;

  void connectionStage(Object? data) {
    final current = operation;
    if (data is! Map ||
        current == null ||
        !current.active ||
        data['operationId'] != current.id)
      return;
    final name = data['stage'];
    if (name == 'permission' || name == 'notifications') {
      current.deadline(name as String, const Duration(seconds: 95));
      phase.value = ConnectionPhase.awaitingPermission;
    } else if (name == 'connecting') {
      current.deadline('connecting', const Duration(seconds: 30));
      phase.value = ConnectionPhase.connecting;
    }
  }

  bool get transitioning => switch (phase.value) {
    ConnectionPhase.preparing ||
    ConnectionPhase.awaitingPermission ||
    ConnectionPhase.connecting ||
    ConnectionPhase.disconnecting => true,
    _ => false,
  };
  bool get canShowFullScreenAd => ready && busy.value == 0 && !transitioning;
  void enter() => busy.value++;
  void leave() {
    if (busy.value > 0) busy.value--;
  }
}

final toolRuntime = ToolRuntime();

String? subscriptionUrl(String input) {
  var value = input.trim();
  for (var hop = 0; hop < 4; hop++) {
    final uri = Uri.tryParse(value);
    if (uri == null) return null;
    if (supportedInstallSchemes.contains(uri.scheme) &&
        uri.host == 'install-config') {
      value = uri.queryParameters['url'] ?? '';
      continue;
    }
    if (!const {'http', 'https'}.contains(uri.scheme) || uri.host.isEmpty)
      return null;
    return uri.removeFragment().toString();
  }
  return null;
}

String redactDiagnosticText(String text) {
  var value = text.replaceAllMapped(
    RegExp(
      r'''\b(https?|ssr?|vmess|vless|trojan|hysteria2?|tuic)://[^\s<>"']+''',
      caseSensitive: false,
    ),
    (match) {
      final uri = Uri.tryParse(match.group(0)!);
      if (uri != null &&
          const {'http', 'https'}.contains(uri.scheme) &&
          uri.host.isNotEmpty) {
        return '${uri.scheme}://${uri.host}${uri.hasPort ? ':${uri.port}' : ''}/…';
      }
      return '${match.group(1)}://<redacted>';
    },
  );
  value = value.replaceAllMapped(
    RegExp(
      r'''(["']?\b(?:password|passwd|secret|token|authorization|cookie|uuid|private-key|preshared-key|api[-_]?key)\b["']?\s*[:=]\s*)[^\r\n,}]+''',
      caseSensitive: false,
    ),
    (match) => '${match.group(1)}<redacted>',
  );
  return value;
}

String proxyRegion(String name) {
  final flag = RegExp(
    r'[\u{1F1E6}-\u{1F1FF}]{2}',
    unicode: true,
  ).firstMatch(name);
  if (flag != null) return flag.group(0)!;
  const regions = {
    '🇭🇰': r'香港|\bHK\b|Hong Kong',
    '🇹🇼': r'台湾|台灣|\bTW\b|Taiwan',
    '🇯🇵': r'日本|东京|東京|\bJP\b|Japan',
    '🇸🇬': r'新加坡|狮城|\bSG\b|Singapore',
    '🇺🇸': r'美国|美國|\bUS\b|United States',
    '🇬🇧': r'英国|英國|\bUK\b|United Kingdom',
    '🇩🇪': r'德国|德國|\bDE\b|Germany',
    '🇫🇷': r'法国|法國|\bFR\b|France',
    '🇰🇷': r'韩国|韓國|\bKR\b|Korea',
    '🇨🇦': r'加拿大|\bCA\b|Canada',
    '🇦🇺': r'澳大利亚|澳洲|\bAU\b|Australia',
  };
  for (final entry in regions.entries) {
    if (RegExp(entry.value, caseSensitive: false).hasMatch(name))
      return entry.key;
  }
  return '🌐';
}
