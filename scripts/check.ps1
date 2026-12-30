Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (Get-Variable -Name PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) {
  $PSNativeCommandUseErrorActionPreference = $false
}

function Invoke-Step([string]$Name, [scriptblock]$Command) {
  Write-Host "==> $Name"
  $global:LASTEXITCODE = 0
  & $Command
  if ($LASTEXITCODE -ne 0) {
    throw "Step failed: $Name (exit code $LASTEXITCODE)"
  }
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$desktopDir = Join-Path $repoRoot 'apps/desktop'

# Ensure cargo is discoverable on Windows when installed via rustup.
$cargoBin = Join-Path $env:USERPROFILE '.cargo\bin'
if ((Test-Path $cargoBin) -and ($env:Path -notlike "*$cargoBin*")) {
  $env:Path = "$cargoBin;$env:Path"
}

if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
  throw 'cargo not found. Install Rust via rustup and ensure cargo is on PATH.'
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw 'npm not found. Install Node.js/npm and ensure npm is on PATH.'
}

Push-Location $repoRoot
try {
  Invoke-Step 'cargo fmt --check' { cargo fmt --all -- --check }
  Invoke-Step 'cargo clippy' { cargo clippy --workspace --all-targets -- -D warnings }
  Invoke-Step 'cargo test' { cargo test --workspace }

  Push-Location $desktopDir
  try {
    Invoke-Step 'npm run lint' { npm run lint }
    Invoke-Step 'npm run test' { npm run test }
    Invoke-Step 'npm run build' { npm run build }
  } finally {
    Pop-Location
  }
} finally {
  Pop-Location
}

Write-Host 'All checks passed.'
