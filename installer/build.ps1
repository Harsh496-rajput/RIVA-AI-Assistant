$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$root = (Get-Location).Path
$app = Join-Path $root 'app'
$stage = Join-Path $root 'stage'
$release = Join-Path $root 'release'
if (Test-Path $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
New-Item -ItemType Directory -Force $stage, $release | Out-Null
Push-Location $app
try {
  & npm.cmd ci --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'npm ci failed' }
  & npm.cmd test
  if ($LASTEXITCODE) { throw 'Unit tests failed' }
  & node scripts/prepare.cjs
  if ($LASTEXITCODE) { throw 'Native helper or speech model preparation failed' }
  Copy-Item -Path 'node_modules\electron\dist\*' -Destination $stage -Recurse -Force
  Rename-Item -LiteralPath (Join-Path $stage 'electron.exe') -NewName 'RIVA.exe'
  & npm.cmd prune --omit=dev --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'Production dependencies failed' }
} finally { Pop-Location }
$dest = Join-Path $stage 'resources\app'
New-Item -ItemType Directory -Force $dest | Out-Null
& robocopy $app $dest /E /R:2 /W:1 /NFL /NDL /NJH /NJS /NP
if ($LASTEXITCODE -ge 8) { throw 'Copy of runtime assets failed' }
$defaultAsar = Join-Path $stage 'resources\default_app.asar'
if (Test-Path $defaultAsar) { Remove-Item -LiteralPath $defaultAsar }
# Verify dependencies in the actual staged app and confirm every model checksum.
Push-Location $dest
try {
  & node -e "if(!require('playwright-core').chromium) process.exit(1); require('onnxruntime-node'); console.log('Browser and native inference dependencies loaded')"
  if ($LASTEXITCODE) { throw 'Packaged dependencies did not load' }
  & node scripts/models.cjs
  if ($LASTEXITCODE) { throw 'Speech asset verification failed' }
  if (!(Test-Path 'native\RivaBridge.exe')) { throw 'Native bridge missing' }
} finally { Pop-Location }
$compiler = Get-Command ISCC.exe -ErrorAction SilentlyContinue
if ($compiler) { $iscc = $compiler.Source }
else { $iscc = "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe" }
if (!(Test-Path $iscc)) { throw 'Inno Setup 6 is required' }
& $iscc (Join-Path $root 'installer\RIVA.iss')
if ($LASTEXITCODE) { throw 'Installer compilation failed' }
$setup = Join-Path $release 'RIVA-Setup.exe'
if (!(Test-Path $setup)) { throw 'Setup executable not found' }
$tempRoot = if ($env:RUNNER_TEMP) { $env:RUNNER_TEMP } else { $env:TEMP }
$testPath = Join-Path $tempRoot ('RIVA-install-test-' + [guid]::NewGuid())
$install = Start-Process -FilePath $setup -ArgumentList '/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART',('/DIR="' + $testPath + '"') -Wait -PassThru
if ($install.ExitCode -ne 0) { throw 'Installer installation test failed' }
foreach ($file in @('RIVA.exe','resources\app\main.cjs','resources\app\node_modules\playwright-core\package.json','resources\app\native\RivaBridge.exe','resources\app\models\onnx-community\whisper-small\onnx\encoder_model_quantized.onnx','resources\app\models\onnx-community\whisper-small\onnx\decoder_model_merged_quantized.onnx')) {
  if (!(Test-Path (Join-Path $testPath $file))) { throw "Installed file missing: $file" }
}
# Start the installed app on the hosted Windows runner to catch early process exit.
$proc = Start-Process -FilePath (Join-Path $testPath 'RIVA.exe') -ArgumentList ('--user-data-dir="' + (Join-Path $testPath 'smoke-profile') + '"') -PassThru
try {
  Start-Sleep -Seconds 10
  $proc.Refresh()
  if ($proc.HasExited) { throw "Installed app exited early: $($proc.ExitCode)" }
  Write-Host 'Installed RIVA process remained running for 10 seconds (hardware and UI actions not verified).'
} finally {
  if (!$proc.HasExited) { & taskkill.exe /PID $proc.Id /T /F | Out-Null }
}
$hash = (Get-FileHash -Algorithm SHA256 $setup).Hash.ToLowerInvariant()
Set-Content -LiteralPath (Join-Path $release 'SHA256SUMS') -Value "$hash  RIVA-Setup.exe" -Encoding ascii
Get-Item $setup | Select-Object Name, Length
