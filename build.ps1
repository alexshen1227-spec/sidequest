# Builds SideQuest.html — a single self-contained file you can share anywhere.
# Run:  powershell -ExecutionPolicy Bypass -File build.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8 = New-Object System.Text.UTF8Encoding($false)

$html   = [System.IO.File]::ReadAllText((Join-Path $root "index.html"), $utf8)
$css    = [System.IO.File]::ReadAllText((Join-Path $root "style.css"), $utf8)
$quests = [System.IO.File]::ReadAllText((Join-Path $root "quests.js"), $utf8)
$app    = [System.IO.File]::ReadAllText((Join-Path $root "app.js"), $utf8)

$html = $html.Replace('<link rel="stylesheet" href="style.css" />', "<style>`n$css`n</style>")
$html = $html.Replace('<script src="quests.js"></script>', "<script>`n$quests`n</script>")
$html = $html.Replace('<script src="app.js"></script>', "<script>`n$app`n</script>")

$out = Join-Path $root "SideQuest.html"
[System.IO.File]::WriteAllText($out, $html, $utf8)
$kb = [Math]::Round((Get-Item $out).Length / 1KB)
Write-Host "Built SideQuest.html ($kb KB) - single file, ready to share."
