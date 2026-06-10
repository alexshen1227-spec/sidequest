# Generates the PWA icons (icons/*.png) — gradient background + the d20 logo.
# Run:  powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$outDir = Join-Path $root "icons"
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

function New-Icon([int]$size, [string]$path) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  # brand gradient, full bleed (maskable-safe)
  $c1 = [System.Drawing.ColorTranslator]::FromHtml("#7c5cff")
  $c2 = [System.Drawing.ColorTranslator]::FromHtml("#21c2ff")
  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c2, 45.0)
  $g.FillRectangle($brush, $rect)

  # d20 glyph — same geometry as the in-app SVG (viewBox 24, center 12,12)
  # glyph height = 50% of canvas so OS masks never clip it
  $scale = $size * 0.5 / 20.0
  function P([double]$x, [double]$y) {
    New-Object System.Drawing.PointF((($x - 12.0) * $scale + $size / 2.0), (($y - 12.0) * $scale + $size / 2.0))
  }

  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, (1.7 * $scale))
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  $hex = @((P 12 2), (P 20.5 7), (P 20.5 17), (P 12 22), (P 3.5 17), (P 3.5 7))
  $tri = @((P 12 2), (P 17 14), (P 7 14))
  $g.DrawPolygon($pen, $hex)
  $g.DrawPolygon($pen, $tri)
  $g.DrawLine($pen, (P 3.5 7), (P 7 14))
  $g.DrawLine($pen, (P 20.5 7), (P 17 14))
  $g.DrawLine($pen, (P 12 22), (P 7 14))
  $g.DrawLine($pen, (P 12 22), (P 17 14))

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $pen.Dispose(); $brush.Dispose(); $g.Dispose(); $bmp.Dispose()
  Write-Host "  $path"
}

Write-Host "Generating icons:"
New-Icon 512 (Join-Path $outDir "icon-512.png")
New-Icon 192 (Join-Path $outDir "icon-192.png")
New-Icon 180 (Join-Path $outDir "apple-touch-icon.png")
Write-Host "Done."
