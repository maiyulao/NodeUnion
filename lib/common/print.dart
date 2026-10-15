import 'tool_runtime.dart';
import 'package:jichanglianmeng/controller.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/models/models.dart';
import 'package:flutter/material.dart';

class CommonPrint {
  static CommonPrint? _instance;

  CommonPrint._internal();

  factory CommonPrint() {
    _instance ??= CommonPrint._internal();
    return _instance!;
  }

  void log(String? text, {LogLevel logLevel = LogLevel.info}) {
    final payload = redactDiagnosticText('[APP] $text');
    debugPrint(payload);
    if (!appController.isAttach) {
      return;
    }
    appController.addLog(Log.app(payload).copyWith(logLevel: logLevel));
  }
}

final commonPrint = CommonPrint();
