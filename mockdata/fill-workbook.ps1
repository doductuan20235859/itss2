$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.IO.Compression.FileSystem

$sourcePath = Join-Path 'D:\itss' 'Bảng tính không có tiêu đề.xlsx'
$outputPath = Join-Path 'D:\itss' 'Bảng tính không có tiêu đề - mockdata sau sử dụng.xlsx'
$responsePath = Join-Path $PSScriptRoot 'phan-hoi-sau-su-dung.json'
$sheetEntryName = 'xl/worksheets/sheet1.xml'
$spreadsheetNamespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
$responses = Get-Content -LiteralPath $responsePath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($responses.Count -ne 20 -or @($responses | Where-Object { $_.answers.Count -ne 6 }).Count) {
    throw 'Expected exactly 20 synthetic respondents with six answers each.'
}
if (Test-Path -LiteralPath $outputPath) { throw 'Output already exists; refusing to overwrite it.' }

function Read-ZipXml($archive, [string]$entryName) {
    $reader = New-Object System.IO.StreamReader($archive.GetEntry($entryName).Open())
    try { $document = New-Object System.Xml.XmlDocument; $document.XmlResolver = $null; $document.LoadXml($reader.ReadToEnd()); return ,$document }
    finally { $reader.Dispose() }
}
function Get-Text($cell, $strings) {
    if ($null -eq $cell) { return '' }
    if ($cell.t -eq 's') { return [string]$strings[[int]$cell.v] }
    if ($cell.t -eq 'inlineStr') { return [string]$cell.is.InnerText }
    return [string]$cell.v
}
function Get-ColumnName([int]$number) {
    $result = ''
    while ($number -gt 0) { $number--; $result = [char](65 + $number % 26) + $result; $number = [math]::Floor($number / 26) }
    return $result
}

$sourceArchive = [System.IO.Compression.ZipFile]::OpenRead($sourcePath)
$preservedValues = @{}
$filledAddresses = New-Object System.Collections.Generic.List[string]
try {
    $stringsDocument = Read-ZipXml $sourceArchive 'xl/sharedStrings.xml'
    $strings = @($stringsDocument.sst.si | ForEach-Object { $_.InnerText })
    $sheet = Read-ZipXml $sourceArchive $sheetEntryName
    $rowsByNumber = @{}
    foreach ($row in $sheet.worksheet.sheetData.row) {
        $rowsByNumber[[int]$row.r] = $row
        foreach ($cell in $row.c) {
            $value = Get-Text $cell $strings
            if ($value -ne '') { $preservedValues[[string]$cell.r] = $value }
        }
    }
    function Set-EmptyCell([int]$rowNumber, [int]$columnNumber, [string]$text, [string]$style) {
        $address = (Get-ColumnName $columnNumber) + $rowNumber
        $row = $rowsByNumber[$rowNumber]
        $cell = $row.c | Where-Object { $_.r -eq $address } | Select-Object -First 1
        if ((Get-Text $cell $strings) -ne '') { return $false }
        if ($null -eq $cell) {
            $cell = $sheet.CreateElement('c', $spreadsheetNamespace)
            $cell.SetAttribute('r', $address)
            $null = $row.AppendChild($cell)
        }
        $cell.RemoveAll()
        $cell.SetAttribute('r', $address)
        $cell.SetAttribute('s', $style)
        $cell.SetAttribute('t', 'inlineStr')
        $inline = $sheet.CreateElement('is', $spreadsheetNamespace)
        $textNode = $sheet.CreateElement('t', $spreadsheetNamespace)
        $textNode.SetAttribute('space', 'http://www.w3.org/XML/1998/namespace', 'preserve')
        $textNode.InnerText = $text
        $null = $inline.AppendChild($textNode)
        $null = $cell.AppendChild($inline)
        return $true
    }
    for ($index = 0; $index -lt 20; $index++) {
        $response = $responses[$index]
        $column = $index + 5
        $notice = $response.id + ' — DỮ LIỆU GIẢ LẬP. Các ô [MOCK] do AI tạo để minh họa sau khi dùng thử; không phải phản hồi thật hoặc lời nói của người có tên ở hàng 3. Ô có sẵn được giữ nguyên.'
        $null = Set-EmptyCell 2 $column $notice '6'
        $null = Set-EmptyCell 3 $column ('[MOCK] ' + $response.profile) '13'
        for ($question = 0; $question -lt 6; $question++) {
            $rowNumber = $question + 4
            if (Set-EmptyCell $rowNumber $column ('[MOCK] ' + $response.answers[$question]) '13') {
                $filledAddresses.Add((Get-ColumnName $column) + $rowNumber)
            }
        }
    }
    if ($filledAddresses.Count -ne 117) { throw ('Unexpected empty answer count: ' + $filledAddresses.Count) }
    # Keep the template, question columns, styles, original names and original answers.
    # Widen only the response columns and adjust row heights for readable wrapped text.
    foreach ($columnDefinition in $sheet.worksheet.cols.col) {
        if ([int]$columnDefinition.min -eq 5 -and [int]$columnDefinition.max -eq 24) {
            $columnDefinition.SetAttribute('width', '34')
            $columnDefinition.SetAttribute('customWidth', '1')
        }
    }
    $rowsByNumber[2].SetAttribute('ht', '110')
    $rowsByNumber[2].SetAttribute('customHeight', '1')
    $rowsByNumber[3].SetAttribute('ht', '82')
    $rowsByNumber[3].SetAttribute('customHeight', '1')
    for ($rowNumber = 4; $rowNumber -le 9; $rowNumber++) {
        $maximumLines = 0
        foreach ($cell in $rowsByNumber[$rowNumber].c) {
            $text = Get-Text $cell $strings
            $lineCount = 0
            foreach ($line in ($text -split "`n")) { $lineCount += [math]::Max(1, [math]::Ceiling($line.Length / 29)) }
            $maximumLines = [math]::Max($maximumLines, $lineCount)
        }
        $height = [math]::Min(409.5, [math]::Max(140, $maximumLines * 15 + 20))
        $rowsByNumber[$rowNumber].SetAttribute('ht', $height.ToString([Globalization.CultureInfo]::InvariantCulture))
        $rowsByNumber[$rowNumber].SetAttribute('customHeight', '1')
    }

    [System.IO.File]::Copy($sourcePath, $outputPath, $false)
    $outputArchive = [System.IO.Compression.ZipFile]::Open($outputPath, [System.IO.Compression.ZipArchiveMode]::Update)
    try {
        $outputArchive.GetEntry($sheetEntryName).Delete()
        $newEntry = $outputArchive.CreateEntry($sheetEntryName, [System.IO.Compression.CompressionLevel]::Optimal)
        $writer = New-Object System.IO.StreamWriter($newEntry.Open(), (New-Object System.Text.UTF8Encoding($false)))
        try { $writer.Write($sheet.OuterXml) } finally { $writer.Dispose() }
    } finally { $outputArchive.Dispose() }

    $verifiedArchive = [System.IO.Compression.ZipFile]::OpenRead($outputPath)
    try {
        $verifiedSheet = Read-ZipXml $verifiedArchive $sheetEntryName
        $verifiedCells = @{}
        foreach ($row in $verifiedSheet.worksheet.sheetData.row) { foreach ($cell in $row.c) { $verifiedCells[[string]$cell.r] = $cell } }
        foreach ($address in $preservedValues.Keys) {
            if ((Get-Text $verifiedCells[$address] $strings) -cne $preservedValues[$address]) { throw ('Original cell changed: ' + $address) }
        }
        foreach ($address in $filledAddresses) {
            if (!(Get-Text $verifiedCells[$address] $strings).StartsWith('[MOCK] ')) { throw ('Missing provenance: ' + $address) }
        }
        for ($column = 5; $column -le 24; $column++) {
            for ($rowNumber = 4; $rowNumber -le 9; $rowNumber++) {
                if ((Get-Text $verifiedCells[((Get-ColumnName $column) + $rowNumber)] $strings) -eq '') { throw 'An answer remains empty.' }
            }
        }
        $hash = [System.Security.Cryptography.SHA256]::Create()
        try {
            foreach ($entry in $sourceArchive.Entries) {
                if ($entry.FullName -eq $sheetEntryName -or $entry.FullName.EndsWith('/')) { continue }
                $other = $verifiedArchive.GetEntry($entry.FullName)
                if ($null -eq $other) { throw ('Archive entry missing: ' + $entry.FullName) }
                $left = $entry.Open(); $right = $other.Open()
                try {
                    $leftHash = [Convert]::ToBase64String($hash.ComputeHash($left))
                    $rightHash = [Convert]::ToBase64String($hash.ComputeHash($right))
                    if ($leftHash -ne $rightHash) { throw ('Unrelated workbook entry changed: ' + $entry.FullName) }
                } finally { $left.Dispose(); $right.Dispose() }
            }
        } finally { $hash.Dispose() }
        Write-Output ('Output: ' + $outputPath)
        Write-Output ('Filled answer cells: ' + $filledAddresses.Count)
        Write-Output ('Original non-empty cells preserved: ' + $preservedValues.Count)
        Write-Output 'Verified: all 120 answer cells populated; 117 new cells marked MOCK; original workbook parts unchanged.'
    } finally { $verifiedArchive.Dispose() }
} finally { $sourceArchive.Dispose() }
