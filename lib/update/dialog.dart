import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../common/app_localizations.dart';
import '../common/tool_strings.dart';
import '../widgets/dialog.dart';
import 'release.dart';

enum _Phase { ready, downloading, verifying, installing, failed }

class AppUpdateDialog extends StatefulWidget {
  const AppUpdateDialog({
    super.key,
    required this.release,
    required this.package,
    required this.downloader,
    required this.install,
    required this.desktop,
  });

  final UpdateRelease release;
  // A Play-managed update has no local APK.
  final UpdatePackage? package;
  final UpdateDownloader downloader;
  final Future<bool> Function(File?) install;
  final bool desktop;

  @override
  State<AppUpdateDialog> createState() => _AppUpdateDialogState();
}

class _AppUpdateDialogState extends State<AppUpdateDialog> {
  _Phase _phase = _Phase.ready;
  CancelToken? _token;
  int _received = 0;
  String? _error;

  @override
  void dispose() {
    _token?.cancel();
    super.dispose();
  }

  Future<void> _start() async {
    if (_phase != _Phase.ready && _phase != _Phase.failed) return;
    final token = _token = CancelToken();
    final package = widget.package;
    setState(() {
      _error = null;
      _received = 0;
      _phase = _Phase.downloading;
    });
    try {
      File? file;
      if (package != null) {
        file = await widget.downloader.download(
          package,
          token: token,
          onProgress: (received) {
            if (!mounted || token.isCancelled) return;
            setState(() {
              _phase = _Phase.downloading;
              _received = received;
            });
          },
          onVerify: () {
            if (mounted && !token.isCancelled) {
              setState(() => _phase = _Phase.verifying);
            }
          },
        );
      }
      if (!mounted) return;
      if (token.isCancelled) {
        Navigator.of(context).pop();
        return;
      }
      setState(() => _phase = _Phase.installing);
      final exit = await widget.install(file);
      if (mounted) Navigator.of(context).pop(exit);
    } catch (error) {
      if (!mounted) return;
      if (token.isCancelled) {
        Navigator.of(context).pop();
        return;
      }
      setState(() {
        _error = switch (error) {
          UpdateIntegrityError() => 'updateIntegrity',
          PlatformException(code: 'permission') => 'updatePermission',
          PlatformException(code: 'play') => 'updatePlay',
          _ when _phase == _Phase.installing => 'updateInstallError',
          _ => 'updateDownloadError',
        };
        _phase = _Phase.failed;
      });
    }
  }

  String _size(int bytes) => '${(bytes / 1048576).toStringAsFixed(1)} MB';

  @override
  Widget build(BuildContext context) {
    final package = widget.package;
    final busy = _phase != _Phase.ready && _phase != _Phase.failed;
    final installing = _phase == _Phase.installing;
    final progress = _phase == _Phase.downloading && package != null
        ? _received / package.size
        : null;
    final theme = Theme.of(context);
    return PopScope(
      canPop: !busy,
      child: CommonDialog(
        title: '${appLocalizations.discoverNewVersion} ${widget.release.tag}',
        actions: [
          if (!installing)
            TextButton(
              onPressed: () {
                if (busy) {
                  _token?.cancel();
                } else {
                  Navigator.of(context).pop();
                }
              },
              child: Text(
                busy ? appLocalizations.cancel : toolText('updateLater'),
              ),
            ),
          if (!busy)
            FilledButton(
              onPressed: _start,
              child: Text(
                toolText(_error == null ? 'updateNow' : 'updateRetry'),
              ),
            ),
        ],
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              package == null
                  ? 'Google Play'
                  : '${package.name} · ${_size(package.size)}',
              style: theme.textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            if (busy) ...[
              LinearProgressIndicator(value: progress),
              const SizedBox(height: 12),
              Text(switch (_phase) {
                _Phase.verifying => toolText('updateVerify'),
                _Phase.installing => toolText('updateInstall'),
                _ =>
                  '${(progress! * 100).floor()}%  ·  ${_size(_received)} / ${_size(package!.size)}',
              }),
            ] else if (_error != null)
              Text(
                toolText(_error!),
                style: TextStyle(color: theme.colorScheme.error),
              )
            else ...[
              if (widget.desktop) ...[
                Text(toolText('updateExit'), style: theme.textTheme.bodyMedium),
                const SizedBox(height: 12),
              ],
              for (final note in widget.release.notes)
                Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Text('• $note'),
                ),
            ],
          ],
        ),
      ),
    );
  }
}
