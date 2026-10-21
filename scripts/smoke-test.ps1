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
$bun = (Get-Command bun).Source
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
Invoke-Checked $bun @("install") $repo "tooling-install"

$bunName = "bun-$runId"
$npmName = "npm-$runId"
Invoke-Checked $bun @("x", "--package", "@microsoft/rayfin-cli@1.36.2", "rayfin", "init", $bunName, "-t", $TemplateSource, "--template-name", "api-service", "--yes", "--skip-install") $OutputDirectory "bun-scaffold"
Invoke-Checked $node @($npxScript, "--yes", "--package", "@microsoft/rayfin-cli@1.36.2", "rayfin", "init", $npmName, "-t", $TemplateSource, "--template-name", "api-service", "--yes") $OutputDirectory "npm-scaffold"

$bunApp = Join-Path $OutputDirectory $bunName
$npmApp = Join-Path $OutputDirectory $npmName
Invoke-Checked $bun @("install") $bunApp "bun-install"
# The scaffold parent can report success after a failed child install.
Invoke-Checked $node @($npmScript, "install", "--no-audit", "--no-fund") $npmApp "npm-install-verify"
Invoke-Checked $bun @("run", "check") $bunApp "bun-check"
Invoke-Checked $bun @("run", "build") $bunApp "bun-build"
Invoke-Checked $node @($npmScript, "run", "check") $npmApp "npm-check"
Invoke-Checked $node @($npmScript, "run", "build") $npmApp "npm-build"
$env:ASTRO_SMOKE_DIRS = "$bunApp;$npmApp"
Invoke-Checked $bun @("test") $repo "contracts"
Write-Output "Bun app: $bunApp"
Write-Output "npm app: $npmApp"
Write-Output "Fabric provisioning, deployment, auth and live connectors were not tested."