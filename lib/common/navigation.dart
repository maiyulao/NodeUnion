import 'tool_strings.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/models/models.dart';
import 'package:jichanglianmeng/views/views.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

String pageLabelMessage(PageLabel label, {String? airportName}) {
  if (label == PageLabel.airport &&
      airportName != null &&
      airportName.isNotEmpty) {
    return airportName;
  }
  return switch (label) {
    PageLabel.dashboard => toolText('connect'),
    PageLabel.proxies => toolText('nodes'),
    PageLabel.profiles => toolText('subscriptions'),
    PageLabel.tools => toolText('settings'),
    _ => Intl.message(label.name),
  };
}

class Navigation {
  static Navigation? _instance;

  List<NavigationItem> getItems({
    bool openLogs = false,
    bool hasProxies = false,
    bool hasService = false,
  }) {
    return [
      NavigationItem(
        keep: false,
        icon: Icon(Icons.power_settings_new_rounded),
        label: PageLabel.dashboard,
        builder: (_) =>
            const DashboardView(key: GlobalObjectKey(PageLabel.dashboard)),
      ),
      NavigationItem(
        icon: const Icon(Icons.dns_outlined),
        label: PageLabel.proxies,
        builder: (_) =>
            const ProxiesView(key: GlobalObjectKey(PageLabel.proxies)),
        modes: [NavigationItemMode.mobile, NavigationItemMode.desktop],
      ),
      NavigationItem(
        icon: Icon(Icons.subscriptions_outlined),
        label: PageLabel.profiles,
        builder: (_) =>
            const ProfilesView(key: GlobalObjectKey(PageLabel.profiles)),
      ),
      NavigationItem(
        icon: const Icon(Icons.language_rounded),
        label: PageLabel.airport,
        description: 'airportDesc',
        builder: (_) =>
            const AirportWebView(key: GlobalObjectKey(PageLabel.airport)),
        modes: hasService
            ? [NavigationItemMode.mobile, NavigationItemMode.desktop]
            : [],
      ),
      NavigationItem(
        icon: Icon(Icons.view_timeline),
        label: PageLabel.requests,
        builder: (_) =>
            const RequestsView(key: GlobalObjectKey(PageLabel.requests)),
        description: 'requestsDesc',
        modes: [NavigationItemMode.more],
      ),
      NavigationItem(
        icon: Icon(Icons.ballot),
        label: PageLabel.connections,
        builder: (_) =>
            const ConnectionsView(key: GlobalObjectKey(PageLabel.connections)),
        description: 'connectionsDesc',
        modes: [NavigationItemMode.more],
      ),
      NavigationItem(
        icon: Icon(Icons.storage),
        label: PageLabel.resources,
        description: 'resourcesDesc',
        builder: (_) =>
            const ResourcesView(key: GlobalObjectKey(PageLabel.resources)),
        modes: [NavigationItemMode.more],
      ),
      NavigationItem(
        icon: const Icon(Icons.adb),
        label: PageLabel.logs,
        builder: (_) => const LogsView(key: GlobalObjectKey(PageLabel.logs)),
        description: 'logsDesc',
        modes: [NavigationItemMode.more],
      ),
      NavigationItem(
        icon: Icon(Icons.tune_rounded),
        label: PageLabel.tools,
        builder: (_) => const ToolsView(key: GlobalObjectKey(PageLabel.tools)),
        modes: [NavigationItemMode.desktop, NavigationItemMode.mobile],
      ),
    ];
  }

  Navigation._internal();

  factory Navigation() {
    _instance ??= Navigation._internal();
    return _instance!;
  }
}

final navigation = Navigation();
