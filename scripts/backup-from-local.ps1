<#
.SYNOPSIS
    Syncs local Antigravity rules and skills into this Git repository for backup.
.PARAMETER WorkspaceRoot
    Optional path to a workspace root containing .agents\rules, skills, or .agents\skills.
    Defaults to the parent directory of this repository if omitted.
#>
[CmdletBinding()]
param(
    [string]$WorkspaceRoot
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($WorkspaceRoot)) {
    $WorkspaceRoot = Split-Path -Parent $RepoRoot
}

$GlobalConfigDir = Join-Path $env:USERPROFILE ".gemini\config"
$GlobalGeminiMd = Join-Path $GlobalConfigDir "GEMINI.md"
$DestGlobalGeminiMd = Join-Path $RepoRoot "global\GEMINI.md"
$DestRulesDir = Join-Path $RepoRoot "rules"
$DestSkillsDir = Join-Path $RepoRoot "skills"

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $DestGlobalGeminiMd), $DestRulesDir, $DestSkillsDir | Out-Null

# 1. Backup global GEMINI.md
if (Test-Path $GlobalGeminiMd) {
    Copy-Item -Force $GlobalGeminiMd $DestGlobalGeminiMd
    Write-Host "[OK] Copied global GEMINI.md -> $DestGlobalGeminiMd"
} else {
    Write-Warning "Global GEMINI.md not found at $GlobalGeminiMd"
}

# 2. Backup workspace .agents\rules\*.md (if present)
$WorkspaceRulesDir = Join-Path $WorkspaceRoot ".agents\rules"
if (Test-Path $WorkspaceRulesDir) {
    $ruleFiles = Get-ChildItem -Path $WorkspaceRulesDir -Filter "*.md" -File -ErrorAction SilentlyContinue
    foreach ($rf in $ruleFiles) {
        Copy-Item -Force $rf.FullName (Join-Path $DestRulesDir $rf.Name)
    }
    Write-Host "[OK] Copied $($ruleFiles.Count) rule(s) from $WorkspaceRulesDir -> $DestRulesDir"
} else {
    Write-Host "[INFO] Workspace rules directory not found at $WorkspaceRulesDir (skipped)"
}

# 3. Backup skills from workspace skills/ and .agents/skills/ (if present)
$ExcludeDirs = @(".git", "node_modules", "__pycache__")

function Copy-SkillDirectory {
    param(
        [Parameter(Mandatory = $true)][string]$SourceDir,
        [Parameter(Mandatory = $true)][string]$TargetDir
    )
    $robocopyArgs = @($SourceDir, $TargetDir, "/E", "/NFL", "/NDL", "/NJH", "/NJS", "/NC", "/NS", "/NP", "/XD") + $ExcludeDirs
    & robocopy @robocopyArgs | Out-Null
    $code = $LASTEXITCODE
    $global:LASTEXITCODE = 0
    if ($code -ge 8) {
        throw "robocopy failed copying '$SourceDir' -> '$TargetDir' (exit code $code)"
    }
}

$SkillSources = @(
    (Join-Path $WorkspaceRoot "skills"),
    (Join-Path $WorkspaceRoot ".agents\skills")
)

$copiedSkills = 0
foreach ($srcRoot in $SkillSources) {
    if (Test-Path $srcRoot) {
        $dirs = Get-ChildItem -Path $srcRoot -Directory -ErrorAction SilentlyContinue
        foreach ($d in $dirs) {
            $target = Join-Path $DestSkillsDir $d.Name
            Copy-SkillDirectory -SourceDir $d.FullName -TargetDir $target
            $copiedSkills++
        }
    }
}
Write-Host "[OK] Synced $copiedSkills skill folder(s) into $DestSkillsDir"

# 4. Show git status inside antigravity-sync
if (Get-Command git -ErrorAction SilentlyContinue) {
    if (Test-Path (Join-Path $RepoRoot ".git")) {
        Write-Host ""
        Write-Host "=== git status --short ==="
        Push-Location $RepoRoot
        try {
            & git status --short
        } finally {
            Pop-Location
        }
    } else {
        Write-Host "[INFO] $RepoRoot is not a git repository yet. Run 'git init' inside it to track changes."
    }
}
