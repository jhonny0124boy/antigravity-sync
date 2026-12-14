<#
.SYNOPSIS
    Restores Antigravity global rules, guardrail rules, and skill paths to the local machine.
.PARAMETER DryRun
    Preview all actions without modifying any local files.
.PARAMETER WorkspaceRoot
    Optional workspace path where rules\*.md will also be copied into <WorkspaceRoot>\.agents\rules\.
#>
[CmdletBinding()]
param(
    [switch]$DryRun,
    [string]$WorkspaceRoot
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceGlobalGemini = Join-Path $RepoRoot "global\GEMINI.md"
$SourceRulesDir = Join-Path $RepoRoot "rules"
$SourceSkillsDir = Join-Path $RepoRoot "skills"
$PluginsManifestPath = Join-Path $RepoRoot "plugins-manifest.json"

$GlobalConfigDir = Join-Path $env:USERPROFILE ".gemini\config"
$TargetGlobalGemini = Join-Path $GlobalConfigDir "GEMINI.md"
$TargetGlobalRulesDir = Join-Path $GlobalConfigDir "rules"
$TargetSkillsJson = Join-Path $GlobalConfigDir "skills.json"

if ($DryRun) {
    Write-Host "[DRY-RUN] No files will be modified."
}

# 1. Backup existing GEMINI.md and skills.json before modifying
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$BackupDir = Join-Path $GlobalConfigDir "backup-$timestamp"
$HasExistingGemini = Test-Path $TargetGlobalGemini
$HasExistingSkillsJson = Test-Path $TargetSkillsJson

if ($HasExistingGemini -or $HasExistingSkillsJson) {
    if ($DryRun) {
        Write-Host "[DRY-RUN] Would create backup directory: $BackupDir"
        if ($HasExistingGemini) { Write-Host "[DRY-RUN] Would back up $TargetGlobalGemini" }
        if ($HasExistingSkillsJson) { Write-Host "[DRY-RUN] Would back up $TargetSkillsJson" }
    } else {
        New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
        if ($HasExistingGemini) {
            Copy-Item -Force $TargetGlobalGemini (Join-Path $BackupDir "GEMINI.md")
        }
        if ($HasExistingSkillsJson) {
            Copy-Item -Force $TargetSkillsJson (Join-Path $BackupDir "skills.json")
        }
        Write-Host "[OK] Backed up existing config to $BackupDir"
    }
}

# 2. Restore global GEMINI.md
if (Test-Path $SourceGlobalGemini) {
    if ($DryRun) {
        Write-Host "[DRY-RUN] Would copy $SourceGlobalGemini -> $TargetGlobalGemini"
    } else {
        New-Item -ItemType Directory -Force -Path $GlobalConfigDir | Out-Null
        Copy-Item -Force $SourceGlobalGemini $TargetGlobalGemini
        Write-Host "[OK] Restored global GEMINI.md -> $TargetGlobalGemini"
    }
} else {
    Write-Warning "Source global GEMINI.md not found at $SourceGlobalGemini"
}

# 3. Restore rules\*.md to global rules dir (and optional workspace .agents\rules\)
if (Test-Path $SourceRulesDir) {
    $ruleFiles = Get-ChildItem -Path $SourceRulesDir -Filter "*.md" -File -ErrorAction SilentlyContinue
    if ($DryRun) {
        Write-Host "[DRY-RUN] Would copy $($ruleFiles.Count) rule file(s) to $TargetGlobalRulesDir"
        if (-not [string]::IsNullOrWhiteSpace($WorkspaceRoot)) {
            $wsRules = Join-Path $WorkspaceRoot ".agents\rules"
            Write-Host "[DRY-RUN] Would also copy $($ruleFiles.Count) rule file(s) to $wsRules"
        }
    } else {
        New-Item -ItemType Directory -Force -Path $TargetGlobalRulesDir | Out-Null
        foreach ($rf in $ruleFiles) {
            Copy-Item -Force $rf.FullName (Join-Path $TargetGlobalRulesDir $rf.Name)
        }
        Write-Host "[OK] Copied $($ruleFiles.Count) rule file(s) -> $TargetGlobalRulesDir"

        if (-not [string]::IsNullOrWhiteSpace($WorkspaceRoot)) {
            $wsRules = Join-Path $WorkspaceRoot ".agents\rules"
            New-Item -ItemType Directory -Force -Path $wsRules | Out-Null
            foreach ($rf in $ruleFiles) {
                Copy-Item -Force $rf.FullName (Join-Path $wsRules $rf.Name)
            }
            Write-Host "[OK] Copied $($ruleFiles.Count) rule file(s) -> $wsRules"
        }
    }
}

# 4. Register repo skills/ path in ~/.gemini/config/skills.json (UTF-8 without BOM)
$NormalizedSkillsPath = ($SourceSkillsDir -replace "\\", "/")
$EntriesList = New-Object System.Collections.ArrayList
$ExistingInherits = $null

if (Test-Path $TargetSkillsJson) {
    $rawJson = Get-Content -Path $TargetSkillsJson -Raw -Encoding UTF8
    if (-not [string]::IsNullOrWhiteSpace($rawJson)) {
        $parsed = $rawJson | ConvertFrom-Json
        if ($null -ne $parsed.inherits) {
            $ExistingInherits = @($parsed.inherits)
        }
        if ($null -ne $parsed.entries) {
            foreach ($entry in @($parsed.entries)) {
                [void]$EntriesList.Add($entry)
            }
        }
    }
}

$AlreadyRegistered = $false
foreach ($entry in $EntriesList) {
    if ($null -ne $entry.path) {
        $normExisting = ($entry.path.TrimEnd('/', '\') -replace "\\", "/")
        if ($normExisting.Equals($NormalizedSkillsPath.TrimEnd('/'), [System.StringComparison]::OrdinalIgnoreCase)) {
            $AlreadyRegistered = $true
            break
        }
    }
}

if (-not $AlreadyRegistered) {
    $newEntry = [ordered]@{ path = $NormalizedSkillsPath }
    [void]$EntriesList.Add([PSCustomObject]$newEntry)
}

if ($DryRun) {
    if ($AlreadyRegistered) {
        Write-Host "[DRY-RUN] skills.json already contains '$NormalizedSkillsPath'"
    } else {
        Write-Host "[DRY-RUN] Would add '$NormalizedSkillsPath' to $TargetSkillsJson"
    }
} else {
    $outputObj = [ordered]@{}
    if ($null -ne $ExistingInherits -and $ExistingInherits.Count -gt 0) {
        $outputObj["inherits"] = $ExistingInherits
    }
    $outputObj["entries"] = @($EntriesList.ToArray())

    $jsonText = ($outputObj | ConvertTo-Json -Depth 10) + "`n"
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    New-Item -ItemType Directory -Force -Path $GlobalConfigDir | Out-Null
    [System.IO.File]::WriteAllText($TargetSkillsJson, $jsonText, $utf8NoBom)

    if ($AlreadyRegistered) {
        Write-Host "[OK] skills.json already registered '$NormalizedSkillsPath' (preserved)"
    } else {
        Write-Host "[OK] Added '$NormalizedSkillsPath' to $TargetSkillsJson"
    }
}

# 5. Remind user about plugins from plugins-manifest.json
if (Test-Path $PluginsManifestPath) {
    $manifest = Get-Content -Path $PluginsManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    Write-Host ""
    Write-Host "=== Plugins Reminder (Re-enable & Sign In via Plugins Manager) ==="
    foreach ($p in $manifest.plugins) {
        Write-Host " - $($p.name): $($p.description)"
    }
}
