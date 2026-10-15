import 'dart:async';

import 'package:app_links/app_links.dart';

import 'print.dart';
import 'tool_runtime.dart';

typedef InstallConfigCallBack = void Function(String url);

class LinkManager {
  static LinkManager? _instance;
  late AppLinks _appLinks;
  StreamSubscription? subscription;

  LinkManager._internal() {
    _appLinks = AppLinks();
  }

  Uri? _capturedInitial;
  Future<void> captureInitialLink() async {
    try {
      _capturedInitial = await _appLinks.getInitialLink();
    } catch (error) {
      commonPrint.log('Initial link unavailable: $error');
    }
  }

  final Set<String> _pending = {};
  final Map<String, DateTime> _recent = {};

  Future<void> initAppLinksListen(
    Function(String url) installConfigCallBack,
  ) async {
    destroy();
    Future<void> handle(Uri uri) async {
      if (uri.host != 'install-config') return;
      final url = subscriptionUrl(uri.toString());
      if (url == null || _pending.contains(url)) return;
      final now = DateTime.now();
      _recent.removeWhere((_, time) => now.difference(time).inSeconds > 5);
      if (_recent.containsKey(url)) return;
      _pending.add(url);
      _recent[url] = now;
      toolRuntime.enter();
      try {
        await installConfigCallBack(url);
      } catch (error) {
        commonPrint.log(error.toString());
      } finally {
        _pending.remove(url);
        toolRuntime.leave();
      }
    }

    subscription = _appLinks.uriLinkStream.listen(handle);
    final initial = _capturedInitial ?? await _appLinks.getInitialLink();
    _capturedInitial = null;
    if (initial != null) await handle(initial);
  }

  void destroy() {
    if (subscription != null) {
      subscription?.cancel();
      subscription = null;
    }
  }

  factory LinkManager() {
    _instance ??= LinkManager._internal();
    return _instance!;
  }
}

final linkManager = LinkManager();
