param(
    [string]$NodePath = "node",
    [string]$OutputDirectory,
    [string]$TemplateSource
)

$ErrorActionPreference = "Stop"
$repo = Split-Path $PSScriptRoot -Parent
if (!$OutputDirectory) { $OutputDirectory = Join-Path (Split-Path $repo -Parent) "test" }
if (!$TemplateSource) { $TemplateSource = $repo }
$node = (Get-Command $NodePath).Source
$npmDirectory = Split-Path (Get-Command npm.cmd).Source -Parent
$npxScript = Join-Path $npmDirectory "node_modules/npm/bin/npx-cli.js"
$npmScript = Join-Path $npmDirectory "node_modules/npm/bin/npm-cli.js"
$nodeVersion = [version](& $node -p "process.versions.node")
if (!(($nodeVersion.Major -eq 22 -and $nodeVersion -ge [version]"22.12.0") -or $nodeVersion.Major -eq 24)) {
    throw "Use Node 22.12+ (22.x) or 24.x via -NodePath; found $nodeVersion."
}
$env:Path = (Split-Path $node -Parent) + ";" + $env:Path
$env:RAYFIN_TELEMETRY_OPTOUT = "1"
$runId = Get-Date -Format "yyyyMMdd-HHmmss"
$logs = Join-Path $repo "notes"
New-Item -ItemType Directory -Force $OutputDirectory | Out-Null

function Invoke-Checked {
    param([string]$Executable, [string[]]$Arguments, [string]$Directory, [string]$Label)
    $stdout = Join-Path $logs "$runId-$Label.log"
    $stderr = Join-Path $logs "$runId-$Label-stderr.log"
    $quotedArguments = $Arguments | ForEach-Object { '"' + $_ + '"' }
    $child = Start-Process -FilePath $Executable -ArgumentList $quotedArguments -WorkingDirectory $Directory -RedirectStandardOutput $stdout -RedirectStandardError $stderr -NoNewWindow -Wait -PassThru
    Get-Content $stdout
    Get-Content $stderr
    Write-Output "$Label exit: $($child.ExitCode)"
    if ($child.ExitCode -ne 0) { throw "$Label failed; see $stdout and $stderr" }
}

Invoke-Checked $node @("--version") $repo "node"
Invoke-Checked $node @($npmScript, "install", "--no-audit", "--no-fund") $repo "tooling-install"

$appName = "npm-$runId"
Invoke-Checked $node @($npxScript, "--yes", "--package", "@microsoft/rayfin-cli@1.36.2", "rayfin", "init", $appName, "-t", $TemplateSource, "--template-name", "api-service", "--yes") $OutputDirectory "scaffold"

$app = Join-Path $OutputDirectory $appName
# The scaffold parent can report success after a failed child install.
Invoke-Checked $node @($npmScript, "install", "--no-audit", "--no-fund") $app "install-verify"
Invoke-Checked $node @($npmScript, "run", "check") $app "check"
Invoke-Checked $node @($npmScript, "run", "build") $app "build"
$env:ASTRO_SMOKE_DIRS = $app
Invoke-Checked $node @($npmScript, "test") $repo "contracts"
Write-Output "App: $app"
Write-Output "Fabric provisioning, deployment, auth and live connectors were not tested."
