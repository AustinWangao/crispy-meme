param(
    [Parameter(Mandatory=$true)]
    [string]$VsdxPath,

    [string]$PreviewPath,

    [string[]]$ExportFormats,

    [string]$OutputDir,
    [string]$OutputBaseName,
    [int]$PageIndex = 1,

    [switch]$Backup,
    [switch]$ExportPreview,
    [switch]$InspectPackage,
    [switch]$CloseOpenDocument
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'visio_export_formats.ps1')

function Close-VisioDocument([string]$path) {
    try {
        $visio = [Runtime.InteropServices.Marshal]::GetActiveObject('Visio.Application')
        for ($i = $visio.Documents.Count; $i -ge 1; $i--) {
            $doc = $visio.Documents.Item($i)
            if ([string]::Equals($doc.FullName, $path, [StringComparison]::OrdinalIgnoreCase)) {
                $doc.Save() | Out-Null
                $doc.Close()
                Write-Output "Closed open Visio document: $path"
            }
        }
        if ($visio.Documents.Count -eq 0) {
            $visio.Quit()
            Write-Output 'Closed empty Visio instance.'
        }
    } catch {
        Write-Output "No controllable Visio instance found: $($_.Exception.Message)"
    }
}

function Backup-Vsdx([string]$path) {
    $dir = Split-Path -Parent $path
    $stem = [IO.Path]::GetFileNameWithoutExtension($path)
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $backupPath = Join-Path $dir "$stem.backup-$stamp.vsdx"
    Copy-Item -LiteralPath $path -Destination $backupPath
    Write-Output "Backup: $backupPath"
}

function Get-RasterImageSize([byte[]]$Bytes) {
    # Read pixel dimensions from PNG (IHDR) or JPEG (SOF) headers without any imaging library.
    if ($null -eq $Bytes -or $Bytes.Length -lt 26) { return $null }

    if ($Bytes[0] -eq 0x89 -and $Bytes[1] -eq 0x50 -and $Bytes[2] -eq 0x4E -and $Bytes[3] -eq 0x47) {
        $w = ([int]$Bytes[16] * 16777216) + ([int]$Bytes[17] * 65536) + ([int]$Bytes[18] * 256) + [int]$Bytes[19]
        $h = ([int]$Bytes[20] * 16777216) + ([int]$Bytes[21] * 65536) + ([int]$Bytes[22] * 256) + [int]$Bytes[23]
        if ($w -le 0 -or $h -le 0) { return $null }
        return [pscustomobject]@{ Width = $w; Height = $h }
    }

    if ($Bytes[0] -eq 0xFF -and $Bytes[1] -eq 0xD8) {
        $i = 2
        while ($i -lt ($Bytes.Length - 9)) {
            if ($Bytes[$i] -ne 0xFF) { $i++; continue }
            $marker = $Bytes[$i + 1]
            if ($marker -eq 0xD8 -or $marker -eq 0x01 -or ($marker -ge 0xD0 -and $marker -le 0xD7)) { $i += 2; continue }
            $len = ([int]$Bytes[$i + 2] * 256) + [int]$Bytes[$i + 3]
            $isSof = ($marker -ge 0xC0 -and $marker -le 0xCF) -and $marker -ne 0xC4 -and $marker -ne 0xC8 -and $marker -ne 0xCC
            if ($isSof) {
                $h = ([int]$Bytes[$i + 5] * 256) + [int]$Bytes[$i + 6]
                $w = ([int]$Bytes[$i + 7] * 256) + [int]$Bytes[$i + 8]
                if ($w -le 0 -or $h -le 0) { return $null }
                return [pscustomobject]@{ Width = $w; Height = $h }
            }
            if ($len -le 0) { return $null }
            $i += 2 + $len
        }
    }

    return $null
}

function Get-VsdxPageSize($Zip) {
    # PageWidth / PageHeight live in visio/pages/pages.xml, not in page1.xml.
    $pages = $Zip.GetEntry('visio/pages/pages.xml')
    if (-not $pages) { return $null }
    $reader = [IO.StreamReader]::new($pages.Open())
    try {
        $text = $reader.ReadToEnd()
    } finally {
        $reader.Close()
    }
    [xml]$xml = $text
    $ns = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
    $ns.AddNamespace('v', 'http://schemas.microsoft.com/office/visio/2012/main')
    $wNode = $xml.SelectSingleNode("//v:PageSheet/v:Cell[@N='PageWidth']", $ns)
    $hNode = $xml.SelectSingleNode("//v:PageSheet/v:Cell[@N='PageHeight']", $ns)
    if (-not $wNode -or -not $hNode) { return $null }
    $w = 0.0
    $h = 0.0
    if (-not [double]::TryParse($wNode.GetAttribute('V'), [ref]$w)) { return $null }
    if (-not [double]::TryParse($hNode.GetAttribute('V'), [ref]$h)) { return $null }
    if ($w -le 0 -or $h -le 0) { return $null }
    return [pscustomobject]@{ Width = $w; Height = $h }
}

function Inspect-VsdxPackage([string]$path) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    try {
        $media = @($zip.Entries | Where-Object { $_.FullName -like 'visio/media/*' } | Sort-Object FullName)
        $page = $zip.GetEntry('visio/pages/page1.xml')
        $shapeCount = 'unknown'
        if ($page) {
            $reader = [IO.StreamReader]::new($page.Open())
            $xmlText = $reader.ReadToEnd()
            $reader.Close()
            [xml]$xml = $xmlText
            $ns = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
            $ns.AddNamespace('v', 'http://schemas.microsoft.com/office/visio/2012/main')
            $shapeCount = $xml.SelectNodes('//v:Shape', $ns).Count
        }
        Write-Output "Shape count: $shapeCount"

        $pageSize = $null
        try { $pageSize = Get-VsdxPageSize $zip } catch { $pageSize = $null }
        if ($pageSize) {
            $pageAspect = $pageSize.Width / $pageSize.Height
            Write-Output ("Page size: {0} x {1} in (aspect {2:N3})" -f $pageSize.Width, $pageSize.Height, $pageAspect)
        } else {
            $pageAspect = $null
            Write-Output 'Page size: unknown (full-page embed check degraded, not a pass)'
        }

        if ($media.Count -eq 0) {
            Write-Output 'Media entries: none'
        }

        $rasterCount = 0
        $rasterBytes = 0
        $suspect = 0
        foreach ($m in $media) {
            Write-Output ("Media: {0} ({1} bytes)" -f $m.FullName, $m.Length)
            if ($m.FullName -notmatch '\.(png|jpe?g)$') { continue }
            $rasterCount++
            $rasterBytes += $m.Length

            $size = $null
            try {
                $stream = $m.Open()
                $buffer = New-Object System.IO.MemoryStream
                $stream.CopyTo($buffer)
                $stream.Close()
                $size = Get-RasterImageSize $buffer.ToArray()
                $buffer.Dispose()
            } catch {
                $size = $null
            }
            if (-not $size) {
                Write-Output ("  raster {0}: pixel size unreadable" -f $m.FullName)
                continue
            }
            $imgAspect = $size.Width / $size.Height
            Write-Output ("  raster {0}: {1} x {2} px (aspect {3:N3})" -f $m.FullName, $size.Width, $size.Height, $imgAspect)

            if ($pageAspect) {
                $delta = [Math]::Abs($imgAspect - $pageAspect) / $pageAspect
                $longEdge = [Math]::Max($size.Width, $size.Height)
                # Three conditions together: same aspect as the page, real pixel size, real file size.
                if ($delta -le 0.02 -and $longEdge -ge 800 -and $m.Length -ge 100000) {
                    $suspect++
                    Write-Output ("  SUSPECT full-page embed: aspect delta {0:P1}, long edge {1} px, {2} bytes" -f $delta, $longEdge, $m.Length)
                }
            }
        }

        Write-Output "Raster media entries: $rasterCount ($rasterBytes bytes)"
        Write-Output "Suspect full-page embedded rasters: $suspect"
    } finally {
        $zip.Dispose()
    }
}

if ($CloseOpenDocument) { Close-VisioDocument $VsdxPath }
if ($Backup) { Backup-Vsdx $VsdxPath }
if ($InspectPackage) { Inspect-VsdxPackage $VsdxPath }

$formatsToExport = New-Object System.Collections.Generic.List[string]
if ($ExportPreview -and -not $formatsToExport.Contains('png')) {
    $formatsToExport.Add('png') | Out-Null
}
foreach ($format in @($ExportFormats)) {
    if ($format -and -not $formatsToExport.Contains($format.ToLowerInvariant())) {
        $formatsToExport.Add($format.ToLowerInvariant()) | Out-Null
    }
}

if ($formatsToExport.Count -gt 0) {
    Export-VisioDocumentFormats `
        -VsdxPath $VsdxPath `
        -Formats @($formatsToExport) `
        -OutputDir $OutputDir `
        -OutputBaseName $OutputBaseName `
        -PageIndex $PageIndex `
        -PreviewPath $PreviewPath `
        -Visible
}
