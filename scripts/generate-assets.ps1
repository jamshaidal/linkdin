$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$assetDir = Join-Path $PSScriptRoot "..\public\assets"
New-Item -ItemType Directory -Path $assetDir -Force | Out-Null

function New-TransparentCanvas {
  param([int]$Width, [int]$Height)
  $bitmap = New-Object System.Drawing.Bitmap($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.Clear([System.Drawing.Color]::Transparent)
  return @{ Bitmap = $bitmap; Graphics = $graphics }
}

function SolidBrush {
  param([string]$Hex)
  return New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($Hex))
}

function AlphaBrush {
  param([int]$Alpha, [string]$Hex)
  $color = [System.Drawing.ColorTranslator]::FromHtml($Hex)
  return New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($Alpha, $color))
}

function PenFrom {
  param([string]$Hex, [float]$Width)
  $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml($Hex), $Width)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  return $pen
}

function Save-Png {
  param($Bitmap, $Graphics, [string]$Path)
  $Graphics.Dispose()
  $Bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  $Bitmap.Dispose()
}

function Draw-Cow {
  $canvas = New-TransparentCanvas 560 360
  $g = $canvas.Graphics

  $shadow = AlphaBrush 88 "#000000"
  $cream = SolidBrush "#F4E1BC"
  $warm = SolidBrush "#D8B06A"
  $dark = SolidBrush "#3B2A24"
  $spot = SolidBrush "#5B3B32"
  $horn = SolidBrush "#FFE2A5"
  $hoof = SolidBrush "#231815"

  $g.FillEllipse($shadow, 58, 286, 384, 40)
  $g.FillEllipse($cream, 110, 112, 270, 132)
  $g.FillEllipse($spot, 158, 132, 66, 50)
  $g.FillEllipse($spot, 274, 146, 76, 58)
  $g.FillEllipse($cream, 344, 98, 112, 92)
  $g.FillEllipse($warm, 420, 127, 52, 42)
  $g.FillEllipse($dark, 425, 141, 8, 8)
  $g.FillEllipse($dark, 454, 141, 8, 8)

  $g.FillPolygon($horn, @(
    [System.Drawing.Point]::new(360, 108),
    [System.Drawing.Point]::new(330, 74),
    [System.Drawing.Point]::new(373, 93)
  ))
  $g.FillPolygon($horn, @(
    [System.Drawing.Point]::new(424, 103),
    [System.Drawing.Point]::new(461, 73),
    [System.Drawing.Point]::new(438, 113)
  ))
  $g.FillPolygon($warm, @(
    [System.Drawing.Point]::new(355, 128),
    [System.Drawing.Point]::new(322, 143),
    [System.Drawing.Point]::new(354, 156)
  ))
  $g.FillPolygon($warm, @(
    [System.Drawing.Point]::new(435, 124),
    [System.Drawing.Point]::new(479, 137),
    [System.Drawing.Point]::new(440, 155)
  ))

  foreach ($x in @(148, 218, 305, 352)) {
    $g.FillRectangle($cream, $x, 216, 28, 72)
    $g.FillRectangle($hoof, $x - 2, 280, 34, 14)
  }

  $tailPen = PenFrom "#3B2A24" 9
  $g.DrawBezier($tailPen, 112, 148, 66, 126, 58, 190, 86, 215)
  $g.FillEllipse($dark, 70, 206, 28, 24)

  $outline = PenFrom "#2B201D" 5
  $g.DrawEllipse($outline, 110, 112, 270, 132)
  $g.DrawEllipse($outline, 344, 98, 112, 92)

  $path = Join-Path $assetDir "cow.png"
  Save-Png $canvas.Bitmap $g $path
}

function Draw-Goat {
  $canvas = New-TransparentCanvas 360 300
  $g = $canvas.Graphics

  $shadow = AlphaBrush 82 "#000000"
  $body = SolidBrush "#EFE2C4"
  $tan = SolidBrush "#B88453"
  $dark = SolidBrush "#3B2B24"
  $horn = SolidBrush "#F9DA98"
  $hoof = SolidBrush "#221714"

  $g.FillEllipse($shadow, 40, 238, 240, 32)
  $g.FillEllipse($body, 76, 118, 154, 78)
  $g.FillEllipse($body, 205, 92, 74, 62)
  $g.FillEllipse($tan, 248, 116, 38, 30)
  $g.FillEllipse($dark, 241, 111, 7, 7)
  $g.FillPolygon($tan, @(
    [System.Drawing.Point]::new(214, 112),
    [System.Drawing.Point]::new(178, 94),
    [System.Drawing.Point]::new(206, 132)
  ))
  $g.FillPolygon($horn, @(
    [System.Drawing.Point]::new(218, 94),
    [System.Drawing.Point]::new(198, 56),
    [System.Drawing.Point]::new(231, 88)
  ))
  $g.FillPolygon($horn, @(
    [System.Drawing.Point]::new(249, 91),
    [System.Drawing.Point]::new(276, 55),
    [System.Drawing.Point]::new(262, 98)
  ))
  $g.FillPolygon($dark, @(
    [System.Drawing.Point]::new(244, 154),
    [System.Drawing.Point]::new(259, 154),
    [System.Drawing.Point]::new(247, 186)
  ))

  foreach ($x in @(98, 146, 192, 218)) {
    $g.FillRectangle($body, $x, 178, 18, 58)
    $g.FillRectangle($hoof, $x - 2, 231, 23, 12)
  }

  $tailPen = PenFrom "#EFE2C4" 8
  $g.DrawBezier($tailPen, 78, 132, 48, 101, 48, 94, 66, 86)

  $outline = PenFrom "#2B201D" 4
  $g.DrawEllipse($outline, 76, 118, 154, 78)
  $g.DrawEllipse($outline, 205, 92, 74, 62)

  $path = Join-Path $assetDir "goat.png"
  Save-Png $canvas.Bitmap $g $path
}

function Draw-Guide {
  $canvas = New-TransparentCanvas 320 380
  $g = $canvas.Graphics

  $shadow = AlphaBrush 88 "#000000"
  $robe = SolidBrush "#F8F1DE"
  $robeShade = SolidBrush "#D8C9A7"
  $skin = SolidBrush "#C78355"
  $headcloth = SolidBrush "#FFFFFF"
  $agal = SolidBrush "#191312"
  $gold = SolidBrush "#D7A84D"
  $dark = SolidBrush "#2A1C19"

  $g.FillEllipse($shadow, 72, 320, 156, 28)

  $g.FillPolygon($robeShade, @(
    [System.Drawing.Point]::new(120, 138),
    [System.Drawing.Point]::new(190, 138),
    [System.Drawing.Point]::new(220, 316),
    [System.Drawing.Point]::new(86, 316)
  ))
  $g.FillPolygon($robe, @(
    [System.Drawing.Point]::new(128, 130),
    [System.Drawing.Point]::new(184, 130),
    [System.Drawing.Point]::new(205, 312),
    [System.Drawing.Point]::new(98, 312)
  ))
  $g.FillRectangle($dark, 108, 307, 38, 14)
  $g.FillRectangle($dark, 168, 307, 38, 14)

  $g.FillEllipse($skin, 128, 64, 58, 58)
  $g.FillPolygon($headcloth, @(
    [System.Drawing.Point]::new(120, 72),
    [System.Drawing.Point]::new(157, 39),
    [System.Drawing.Point]::new(196, 72),
    [System.Drawing.Point]::new(186, 126),
    [System.Drawing.Point]::new(126, 126)
  ))
  $g.FillEllipse($agal, 122, 56, 70, 18)
  $g.FillRectangle($agal, 123, 66, 68, 8)
  $g.FillEllipse($dark, 143, 88, 6, 6)
  $g.FillEllipse($dark, 167, 88, 6, 6)
  $smilePen = PenFrom "#5D3428" 3
  $g.DrawArc($smilePen, 145, 92, 30, 18, 20, 138)

  $armPen = PenFrom "#F8F1DE" 20
  $g.DrawBezier($armPen, 125, 156, 80, 174, 78, 220, 102, 244)
  $g.DrawBezier($armPen, 186, 154, 236, 168, 246, 205, 238, 246)
  $skinPen = PenFrom "#C78355" 11
  $g.DrawLine($skinPen, 103, 244, 93, 259)
  $g.DrawLine($skinPen, 238, 246, 251, 258)

  $staffPen = PenFrom "#8C5A34" 7
  $g.DrawLine($staffPen, 246, 152, 272, 318)
  $ropePen = PenFrom "#D7A84D" 5
  $g.DrawBezier($ropePen, 248, 256, 210, 238, 173, 246, 132, 254)

  $beltPen = PenFrom "#D7A84D" 9
  $g.DrawLine($beltPen, 110, 192, 196, 192)

  $path = Join-Path $assetDir "arab-guide.png"
  Save-Png $canvas.Bitmap $g $path
}

Draw-Cow
Draw-Goat
Draw-Guide

Write-Host "Generated Eid procession PNG assets in $assetDir"
