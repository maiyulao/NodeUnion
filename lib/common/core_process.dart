import 'dart:async';
import 'dart:convert';
import 'dart:io';

Future<Process> launchConnectedCore({
  required String executable,
  required List<String> arguments,
  required Future<void> connected,
  Duration timeout = const Duration(seconds: 15),
  void Function(String)? onDiagnostic,
}) async {
  if (!await File(executable).exists()) {
    throw StateError('Core executable is missing: $executable');
  }
  final process = await Process.start(executable, arguments);
  unawaited(process.stdout.drain<void>());
  process.stderr
      .transform(const Utf8Decoder(allowMalformed: true))
      .listen(onDiagnostic ?? (_) {});
  try {
    await Future.any<void>([
      connected,
      process.exitCode.then<void>((code) {
        throw StateError('Core exited before connecting (code $code)');
      }),
    ]).timeout(timeout);
    return process;
  } catch (_) {
    process.kill();
    try {
      await process.exitCode.timeout(const Duration(seconds: 2));
    } on TimeoutException {
      process.kill(ProcessSignal.sigkill);
    }
    rethrow;
  }
}
