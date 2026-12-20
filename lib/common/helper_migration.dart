import 'package:path/path.dart' as paths;
import 'legacy_brand.dart';

String _psLiteral(String value) => "'${value.replaceAll("'", "''")}'";

/// Only touches services whose executable belongs to this installation.
String helperMigrationScript({
  required String helperPath,
  required String legacyPath,
  required String resultPath,
  required String expectedHash,
}) {
  return r'''
$ErrorActionPreference = 'Stop'
$newName = 'NodeUnionHelperService'
$oldName = OLD_NAME
$newPath = NEW_PATH
$oldPath = OLD_PATH
$resultPath = RESULT_PATH
$expectedHash = EXPECTED_HASH
$created = $false
$newOwned = $false
$oldWasRunning = $false
function Owns-Service($service, $path) {
  if ($null -eq $service) { return $false }
  $command = $service.PathName.Trim()
  if ($command.StartsWith('"')) { $exe = $command.Split('"')[1] }
  else { $exe = $command }
  return [IO.Path]::GetFullPath($exe).Equals([IO.Path]::GetFullPath($path), [StringComparison]::OrdinalIgnoreCase)
}
try {
  if (!(Test-Path -LiteralPath $newPath)) { throw 'Helper executable missing' }
  $new = Get-CimInstance Win32_Service -Filter "Name='$newName'"
  $old = Get-CimInstance Win32_Service -Filter "Name='$oldName'"
  if ($null -ne $new -and !(Owns-Service $new $newPath)) { throw 'Service belongs to another installation' }
  $newOwned = $true
  if ($null -eq $new) {
    New-Service -Name $newName -BinaryPathName ('"' + $newPath + '"') -DisplayName 'NodeUnion Helper Service' -StartupType Automatic | Out-Null
    $created = $true
  }
  if ((Owns-Service $old $oldPath) -and $old.State -eq 'Running') {
    $oldWasRunning = $true
    Stop-Service $oldName
    (Get-Service $oldName).WaitForStatus('Stopped', [TimeSpan]::FromSeconds(10))
  }
  $current = Get-Service $newName
  if ($current.Status -ne 'Stopped') {
    Stop-Service $newName
    (Get-Service $newName).WaitForStatus('Stopped', [TimeSpan]::FromSeconds(10))
  }
  Start-Service $newName
  (Get-Service $newName).WaitForStatus('Running', [TimeSpan]::FromSeconds(15))
  $healthy = $false
  for ($i = 0; $i -lt 15; $i++) {
    try {
      $hash = Invoke-RestMethod 'http://127.0.0.1:47890/ping' -TimeoutSec 2
      if ($hash -eq $expectedHash) { $healthy = $true; break }
    } catch {}
    Start-Sleep -Milliseconds 200
  }
  if (!$healthy) { throw 'Helper health check failed' }
  if (Owns-Service $old $oldPath) {
    & sc.exe delete $oldName | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Legacy service cleanup failed' }
  }
  [IO.File]::WriteAllText($resultPath, 'ok')
} catch {
  if ($newOwned) { Stop-Service $newName -ErrorAction SilentlyContinue }
  if ($created) { & sc.exe delete $newName | Out-Null }
  if ($oldWasRunning) { Start-Service $oldName -ErrorAction SilentlyContinue }
  [IO.File]::WriteAllText($resultPath, 'failed')
}
'''
      .replaceAll('OLD_NAME', _psLiteral(legacyHelperService))
      .replaceAll('NEW_PATH', _psLiteral(helperPath))
      .replaceAll('OLD_PATH', _psLiteral(legacyPath))
      .replaceAll('RESULT_PATH', _psLiteral(resultPath))
      .replaceAll('EXPECTED_HASH', _psLiteral(expectedHash));
}

bool serviceOwnsExecutable(String command, String expectedPath) {
  final value = command.trim();
  if (value.isEmpty) return false;
  final String executable;
  if (value.startsWith('"')) {
    final end = value.indexOf('"', 1);
    if (end < 0) return false;
    executable = value.substring(1, end);
  } else {
    executable = value;
  }
  return paths.windows.normalize(executable).toLowerCase() ==
      paths.windows.normalize(expectedPath).toLowerCase();
}
