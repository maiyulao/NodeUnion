import 'dart:io';

import 'package:path/path.dart' as p;

// Extract while the client can still report errors. Only replace files listed
// in the ZIP and preserve unrelated files in the portable directory.
Future<void> installPortable(File archive) async {
  final current = File(Platform.resolvedExecutable);
  if (p.basename(current.path).toLowerCase() != 'jichanglianmeng.exe') {
    throw StateError('Unknown portable executable');
  }
  final stage = await current.parent.createTemp('.nodeunion-');
  final powershell = p.join(
    Platform.environment['SystemRoot']!,
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe',
  );
  const options = ['-NoProfile', '-NonInteractive', '-Command'];
  final environment = {
    'NU_ZIP': archive.path,
    'NU_STAGE': stage.path,
    'NU_PID': '$pid',
    'NU_APP': current.path,
  };
  try {
    final prepare = await Process.run(powershell, [
      ...options,
      r'''
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$next = Join-Path $env:NU_STAGE 'next'
[IO.Compression.ZipFile]::ExtractToDirectory($env:NU_ZIP, $next)
foreach ($file in 'jichanglianmeng.exe','NodeUnionCore.exe','NodeUnionHelperService.exe','data/app.so') {
  if (!(Test-Path -LiteralPath (Join-Path $next $file) -PathType Leaf)) { throw 'Incomplete ZIP' }
}
''',
    ], environment: environment);
    if (prepare.exitCode != 0) throw StateError('Cannot unpack update');
    await Process.start(
      powershell,
      [
        ...options,
        r'''
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetDirectoryName($env:NU_APP)
$next = Join-Path $env:NU_STAGE 'next'
$old = Join-Path $env:NU_STAGE 'old'
$changed = [Collections.Stack]::new()
$process = Get-Process -Id $env:NU_PID -ErrorAction SilentlyContinue
if ($process -and !$process.WaitForExit(30000)) { exit 1 }
try {
  foreach ($file in (Get-ChildItem -LiteralPath $next -File -Recurse -Force)) {
    $name = $file.FullName.Substring($next.Length + 1)
    $target = Join-Path $root $name
    $backup = Join-Path $old $name
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
    if ([IO.File]::Exists($target)) {
      [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($backup)) | Out-Null
      [IO.File]::Replace($file.FullName, $target, $backup)
    } else {
      [IO.File]::Move($file.FullName, $target)
    }
    $changed.Push($name)
  }
  Start-Process -FilePath $env:NU_APP -WorkingDirectory $root
} catch {
  while ($changed.Count) {
    $name = $changed.Pop()
    $backup = Join-Path $old $name
    $target = Join-Path $root $name
    if ([IO.File]::Exists($backup)) { [IO.File]::Replace($backup, $target, (Join-Path $next $name)) }
    else { [IO.File]::Delete($target) }
  }
  Start-Process -FilePath $env:NU_APP -WorkingDirectory $root
  Add-Type -AssemblyName System.Windows.Forms
  [Windows.Forms.MessageBox]::Show('Update failed. The previous version has been restored.', 'NodeUnion')
}
Remove-Item -LiteralPath $env:NU_STAGE -Recurse -Force
''',
      ],
      environment: environment,
      mode: ProcessStartMode.detached,
    );
  } catch (_) {
    await stage.delete(recursive: true);
    rethrow;
  }
}
