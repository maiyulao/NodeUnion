# Reproduce the directory mismatch on a disposable Windows runner.
# Execute only the pure path comparison and conflict guard, never the migration.
$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw "$PSScriptRoot/../lib/common/helper_migration.dart"
$comparison = [regex]::Match($source,'(?s)function Owns-Service.*?\r?\n\}').Value
$guard = [regex]::Match($source,'(?m)^  if .*?Service belongs to another installation.*$').Value
if (!$comparison -or !$guard) { throw 'Update the path fixture for the current helper' }
. ([scriptblock]::Create($comparison))
$name = 'NodeUnionSitePathTest'
$original = "$env:RUNNER_TEMP\Installed A\NodeUnionHelper.exe"
$newPath = "$env:RUNNER_TEMP\Portable B\NodeUnionHelper.exe"
New-Service -Name $name -BinaryPathName ('"' + $original + '"') -StartupType Manual | Out-Null
try {
  $new = Get-CimInstance Win32_Service -Filter "Name='$name'"
  if (!(Owns-Service $new $original)) { throw 'Same installation not recognized' }
  try {
    & ([scriptblock]::Create($guard))
    throw 'Moved installation was accepted'
  } catch {
    if ($_.Exception.Message -ne 'Service belongs to another installation') { throw }
    Write-Output 'Reproduced helper ownership conflict after directory change'
  }
} finally {
  Remove-Service -Name $name
}
