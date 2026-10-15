import 'package:jichanglianmeng/common/core_process.dart';
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:jichanglianmeng/common/common.dart';
import 'package:jichanglianmeng/core/core.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/models/core.dart';

import 'interface.dart';

class CoreService extends CoreHandlerInterface {
  static CoreService? _instance;

  final Completer<ServerSocket> _serverCompleter = Completer();

  Completer<Socket> _socketCompleter = Completer();

  Completer<bool> _shutdownCompleter = Completer();

  final Map<String, Completer> _callbackCompleterMap = {};

  Process? _process;
  int _socketGeneration = 0;

  factory CoreService() {
    _instance ??= CoreService._internal();
    return _instance!;
  }

  CoreService._internal() {
    _initServer();
  }

  Future<void> handleResult(ActionResult result) async {
    final completer = _callbackCompleterMap[result.id];
    final data = await parasResult(result);
    if (result.id?.isEmpty == true) {
      coreEventManager.sendEvent(CoreEvent.fromJson(result.data));
    }
    if (completer?.isCompleted == true) {
      return;
    }
    completer?.complete(data);
  }

  Future<void> _initServer() async {
    final server = await retry(
      task: () async {
        try {
          final address = !system.isWindows
              ? InternetAddress(unixSocketPath, type: InternetAddressType.unix)
              : InternetAddress(localhost, type: InternetAddressType.IPv4);
          await _deleteSocketFile();
          final server = await ServerSocket.bind(address, 0, shared: true);
          server.listen((socket) async {
            await _attachSocket(socket);
          });
          return server;
        } catch (_) {
          return null;
        }
      },
      retryIf: (server) => server == null,
    );
    if (server == null) {
      _serverCompleter.completeError(
        StateError('Could not open the core connection server'),
      );
      return;
    }
    _serverCompleter.complete(server);
  }

  Future<void> _attachSocket(Socket socket) async {
    final generation = ++_socketGeneration;
    await _destroySocket();
    _socketCompleter.complete(socket);
    socket
        .transform(uint8ListToListIntConverter)
        .transform(utf8.decoder)
        .transform(LineSplitter())
        .listen((data) async {
          final dataJson = await data.trim().commonToJSON<dynamic>();
          handleResult(ActionResult.fromJson(dataJson));
        })
        .onDone(() {
          if (generation == _socketGeneration) _handleInvokeCrashEvent();
          if (!_shutdownCompleter.isCompleted) {
            _shutdownCompleter.complete(true);
          }
        });
  }

  void _handleInvokeCrashEvent() {
    coreEventManager.sendEvent(
      CoreEvent(type: CoreEventType.crash, data: 'socket done'),
    );
  }

  Future<void> start() async {
    if (_process != null) await shutdown(false);
    final serverSocket = await _serverCompleter.future.timeout(
      const Duration(seconds: 15),
    );
    final arg = system.isWindows
        ? '${serverSocket.port}'
        : serverSocket.address.address;
    if (system.isWindows && await system.checkIsAdmin()) {
      if (await request.startCoreByHelper(arg)) {
        try {
          await _socketCompleter.future.timeout(const Duration(seconds: 15));
          return;
        } catch (_) {
          await request.stopCoreByHelper();
        }
      }
    }
    _process = await launchConnectedCore(
      executable: appPath.corePath,
      arguments: [arg],
      connected: _socketCompleter.future.then<void>((_) {}),
      onDiagnostic: (error) =>
          commonPrint.log(error, logLevel: LogLevel.warning),
    );
  }

  @override
  destroy() async {
    final server = await _serverCompleter.future;
    await shutdown(false);
    await server.close();
    await _deleteSocketFile();
    return true;
  }

  Future<void> sendMessage(String message) async {
    final socket = await _socketCompleter.future.timeout(
      const Duration(seconds: 15),
    );
    socket.writeln(message);
  }

  Future<void> _deleteSocketFile() async {
    if (!system.isWindows) {
      final file = File(unixSocketPath);
      await file.safeDelete();
    }
  }

  Future<void> _destroySocket() async {
    if (_socketCompleter.isCompleted) {
      final socket = await _socketCompleter.future;
      _socketCompleter = Completer();
      await socket.close();
    }
  }

  @override
  shutdown(bool isUser) async {
    if (!_socketCompleter.isCompleted && _process == null) {
      return false;
    }
    _shutdownCompleter = Completer();
    _socketGeneration++;
    await _destroySocket();
    _clearCompleter();
    if (system.isWindows) {
      await request.stopCoreByHelper();
    }
    _process?.kill();
    _process = null;
    if (isUser) {
      return _shutdownCompleter.future;
    } else {
      return true;
    }
  }

  void _clearCompleter() {
    for (final completer in _callbackCompleterMap.values) {
      completer.safeCompleter(null);
    }
  }

  @override
  Future<String> preload() async {
    await _serverCompleter.future;
    await start();
    return '';
  }

  @override
  Future<T?> invoke<T>({
    required ActionMethod method,
    dynamic data,
    Duration? timeout,
  }) async {
    final id = '${method.name}#${utils.id}';
    _callbackCompleterMap[id] = Completer<T?>();
    try {
      await sendMessage(
        json.encode(Action(id: id, method: method, data: data)),
      );
    } catch (_) {
      _callbackCompleterMap.remove(id);
      rethrow;
    }
    return (_callbackCompleterMap[id] as Completer<T?>).future.withTimeout(
      timeout: timeout,
      onLast: () {
        final completer = _callbackCompleterMap[id];
        completer?.safeCompleter(null);
        _callbackCompleterMap.remove(id);
      },
      tag: id,
      onTimeout: () => null,
    );
  }

  @override
  Completer get completer => _socketCompleter;
}

final coreService = system.isDesktop ? CoreService() : null;
