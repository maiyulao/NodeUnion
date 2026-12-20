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
  bool _acceptConnections = false;

  factory CoreService() {
    _instance ??= CoreService._internal();
    return _instance!;
  }

  CoreService._internal() {
    _initServer();
  }

  Future<void> handleResult(ActionResult result) async {
    final completer = _callbackCompleterMap.remove(result.id);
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
            if (_acceptConnections) {
              await _attachSocket(socket);
            } else {
              socket.destroy();
            }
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
        .listen(
          (data) async {
            final dataJson = await data.trim().commonToJSON<dynamic>();
            handleResult(ActionResult.fromJson(dataJson));
          },
          onError: (Object error) {
            if (generation == _socketGeneration) socket.destroy();
          },
        )
        .onDone(() {
          if (generation == _socketGeneration) {
            _socketGeneration++;
            socket.destroy();
            _socketCompleter = Completer();
            _clearCompleter();
            _handleInvokeCrashEvent();
          }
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
    _acceptConnections = true;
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
      socket.destroy();
    }
  }

  @override
  shutdown(bool isUser) async {
    _shutdownCompleter = Completer();
    _acceptConnections = false;
    _socketGeneration++;
    if (!_socketCompleter.isCompleted) {
      _socketCompleter.future.ignore();
      _socketCompleter.completeError(StateError('Core connection reset'));
      _socketCompleter = Completer();
    }
    await _destroySocket();
    _clearCompleter();
    final process = _process;
    _process = null;
    process?.kill();
    if (system.isWindows) {
      await request.stopCoreByHelper().timeout(const Duration(seconds: 5));
    }
    if (process != null) {
      try {
        await process.exitCode.timeout(const Duration(seconds: 2));
      } on TimeoutException {
        process.kill(ProcessSignal.sigkill);
        await process.exitCode.timeout(const Duration(seconds: 2));
      }
    }
    if (isUser) {
      return _shutdownCompleter.future.timeout(
        const Duration(seconds: 5),
        onTimeout: () => true,
      );
    } else {
      return true;
    }
  }

  void _clearCompleter() {
    for (final completer in _callbackCompleterMap.values) {
      completer.safeCompleter(null);
    }
    _callbackCompleterMap.clear();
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
    final pending = Completer<T?>();
    _callbackCompleterMap[id] = pending;
    try {
      await sendMessage(
        json.encode(Action(id: id, method: method, data: data)),
      );
      return await pending.future.timeout(
        timeout ?? const Duration(minutes: 3),
      );
    } on TimeoutException {
      return null;
    } finally {
      _callbackCompleterMap.remove(id);
    }
  }

  @override
  Completer get completer => _socketCompleter;
}

final coreService = system.isDesktop ? CoreService() : null;
