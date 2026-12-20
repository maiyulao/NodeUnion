import 'dart:async';
import 'dart:io';

import "package:path/path.dart";

import 'proxy_platform_interface.dart';

enum ProxyTypes { http, https, socks }

class Proxy extends ProxyPlatform {
  static String url = "127.0.0.1";
  int _epoch = 0;
  int _pendingStarts = 0;
  final Object _epochKey = Object();

  Future<ProcessResult> _run(String executable, List<String> arguments) async {
    final epoch = Zone.current[_epochKey];
    if (epoch != _epoch) throw StateError('Proxy operation superseded');
    final process = await Process.start(executable, arguments);
    try {
      final output =
          process.stdout.transform(const SystemEncoding().decoder).join();
      final errors =
          process.stderr.transform(const SystemEncoding().decoder).join();
      final code = await process.exitCode.timeout(const Duration(seconds: 5));
      if (epoch != _epoch) throw StateError('Proxy operation superseded');
      return ProcessResult(process.pid, code, await output, await errors);
    } finally {
      process.kill(ProcessSignal.sigkill);
    }
  }

  @override
  Future<bool?> startProxy(
    int port, [
    List<String> bypassDomain = const [],
  ]) async {
    final epoch = ++_epoch;
    _pendingStarts++;
    try {
      return await runZoned(
          () async => switch (Platform.operatingSystem) {
                "macos" => await _startProxyWithMacos(port, bypassDomain),
                "linux" => await _startProxyWithLinux(port, bypassDomain),
                "windows" =>
                  await ProxyPlatform.instance.startProxy(port, bypassDomain),
                String() => false,
              },
          zoneValues: {_epochKey: epoch});
    } finally {
      _pendingStarts--;
    }
  }

  @override
  Future<bool?> stopProxy() async {
    final epoch = ++_epoch;
    final stopped = await runZoned(
        () async => switch (Platform.operatingSystem) {
              "macos" => await _stopProxyWithMacos(),
              "linux" => await _stopProxyWithLinux(),
              "windows" => await ProxyPlatform.instance.stopProxy(),
              String() => false,
            },
        zoneValues: {_epochKey: epoch});
    return stopped == true && _pendingStarts == 0;
  }

  Future<bool> _startProxyWithLinux(int port, List<String> bypassDomain) async {
    try {
      final homeDir = Platform.environment['HOME']!;
      final configDir = join(homeDir, ".config");
      final cmdList = List<List<String>>.empty(growable: true);
      final desktop = Platform.environment['XDG_CURRENT_DESKTOP'];
      final isKDE = desktop == "KDE";
      if (isKDE) {
        cmdList.add(
          [
            "kwriteconfig5",
            "--file",
            "$configDir/kioslaverc",
            "--group",
            "Proxy Settings",
            "--key",
            "ProxyType",
            "1"
          ],
        );
        cmdList.add(
          [
            "kwriteconfig5",
            "--file",
            "$configDir/kioslaverc",
            "--group",
            "Proxy Settings",
            "--key",
            "NoProxyFor",
            bypassDomain.join(",")
          ],
        );
      } else {
        cmdList.add(
          ["gsettings", "set", "org.gnome.system.proxy", "mode", "manual"],
        );
        final ignoreHosts = "\"['${bypassDomain.join("', '")}']\"";
        cmdList.add(
          [
            "gsettings",
            "set",
            "org.gnome.system.proxy",
            "ignore-hosts",
            ignoreHosts
          ],
        );
      }
      for (final type in ProxyTypes.values) {
        if (!isKDE) {
          cmdList.add(
            [
              "gsettings",
              "set",
              "org.gnome.system.proxy.${type.name}",
              "host",
              url
            ],
          );
          cmdList.add(
            [
              "gsettings",
              "set",
              "org.gnome.system.proxy.${type.name}",
              "port",
              "$port"
            ],
          );
          cmdList.add(
            [
              "gsettings",
              "set",
              "org.gnome.system.proxy.${type.name}",
              "port",
              "$port"
            ],
          );
          cmdList.add(
            [
              "gsettings",
              "set",
              "org.gnome.system.proxy.${type.name}",
              "port",
              "$port"
            ],
          );
        }
        if (isKDE) {
          cmdList.add(
            [
              "kwriteconfig5",
              "--file",
              "$configDir/kioslaverc",
              "--group",
              "Proxy Settings",
              "--key",
              "${type.name}Proxy",
              "${type.name}://$url:$port"
            ],
          );
        }
      }
      for (final cmd in cmdList) {
        final result = await _run(cmd[0], cmd.sublist(1));
        if (result.exitCode != 0) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> _stopProxyWithLinux() async {
    try {
      final homeDir = Platform.environment['HOME']!;
      final configDir = join(homeDir, ".config/");
      final cmdList = List<List<String>>.empty(growable: true);
      final desktop = Platform.environment['XDG_CURRENT_DESKTOP'];
      final isKDE = desktop == "KDE";
      if (isKDE) {
        cmdList.add(
          [
            "kwriteconfig5",
            "--file",
            "$configDir/kioslaverc",
            "--group",
            "Proxy Settings",
            "--key",
            "ProxyType",
            "0"
          ],
        );
      } else {
        cmdList.add(
          ["gsettings", "set", "org.gnome.system.proxy", "mode", "none"],
        );
      }
      for (final cmd in cmdList) {
        final result = await _run(cmd[0], cmd.sublist(1));
        if (result.exitCode != 0) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> _startProxyWithMacos(int port, List<String> bypassDomain) async {
    try {
      final devices = await _getNetworkDeviceListWithMacos();
      if (devices.isEmpty) return false;
      for (final dev in devices) {
        final results = await Future.wait([
          _run(
            "/usr/sbin/networksetup",
            ["-setwebproxystate", dev, "on"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setwebproxy", dev, url, "$port"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsecurewebproxystate", dev, "on"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsecurewebproxy", dev, url, "$port"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsocksfirewallproxystate", dev, "on"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsocksfirewallproxy", dev, url, "$port"],
          ),
          _run(
            "/usr/sbin/networksetup",
            [
              "-setproxybypassdomains",
              dev,
              ...bypassDomain.isEmpty ? ["Empty"] : bypassDomain,
            ],
          ),
        ]);
        if (results.any((result) => result.exitCode != 0)) return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  Future<bool> _stopProxyWithMacos() async {
    try {
      final devices = await _getNetworkDeviceListWithMacos();
      if (devices.isEmpty) return false;
      for (final dev in devices) {
        final results = await Future.wait([
          _run(
            "/usr/sbin/networksetup",
            ["-setautoproxystate", dev, "off"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setwebproxystate", dev, "off"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsecurewebproxystate", dev, "off"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setsocksfirewallproxystate", dev, "off"],
          ),
          _run(
            "/usr/sbin/networksetup",
            ["-setproxybypassdomains", dev, ""],
          ),
        ]);
        if (results.any((result) => result.exitCode != 0)) return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  Future<List<String>> _getNetworkDeviceListWithMacos() async {
    final res =
        await _run("/usr/sbin/networksetup", ["-listallnetworkservices"]);
    if (res.exitCode != 0) throw StateError('Unable to list network services');
    return res.stdout
        .toString()
        .split("\n")
        .skip(1)
        .map((line) => line.trim())
        .where((line) => line.isNotEmpty && !line.startsWith('*'))
        .toList();
  }
}
