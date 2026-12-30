# export.ps1 — выгрузка библиотеки тегов в tags_exchange.csv для правки в Excel
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path "data.json"))       { Write-Host "ОШИБКА: data.json не найден в папке проекта" -ForegroundColor Red; exit 1 }
if (-not (Test-Path "descriptions.js")) { Write-Host "ОШИБКА: descriptions.js не найден в папке проекта" -ForegroundColor Red; exit 1 }

# --- бэкап CSV и защита несданных правок ---
if (Test-Path "tags_exchange.csv") {
  New-Item -ItemType Directory -Force -Path "_backup" | Out-Null
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  Copy-Item "tags_exchange.csv" ("_backup\tags_exchange_" + $stamp + ".csv")
  $prev = @(Get-ChildItem "_backup\tags_exchange_*.csv" | Sort-Object Name -Descending)
  if ($prev.Count -ge 2) {
    $a = [System.IO.File]::ReadAllBytes($prev[0].FullName)
    $b = [System.IO.File]::ReadAllBytes($prev[1].FullName)
    $same = ($a.Length -eq $b.Length)
    if ($same) {
      for ($i = 0; $i -lt $a.Length; $i++) { if ($a[$i] -ne $b[$i]) { $same = $false; break } }
    }
    if (-not $same) {
      Write-Host ""
      Write-Host "ВНИМАНИЕ: в tags_exchange.csv есть правки, которых нет в прошлом экспорте." -ForegroundColor Yellow
      Write-Host "Если их ещё не внёс import.bat — экспорт их затрёт (копия уже в _backup)." -ForegroundColor Yellow
      $ans = Read-Host "Продолжить экспорт? (y/n)"
      if ($ans -notmatch '^[yYдД]') { Write-Host "Отменено." -ForegroundColor Cyan; exit 0 }
    }
  }
}

function Unesc-Js([string]$s) {
  $sb = New-Object System.Text.StringBuilder
  $i = 0
  while ($i -lt $s.Length) {
    $c = $s[$i]
    if ($c -eq '\') {
      if (($i + 1) -ge $s.Length) { break }
      $n = $s[$i + 1]
      if ($n -eq 'n')     { [void]$sb.Append("`n"); $i += 2 }
      elseif ($n -eq 'r') { [void]$sb.Append("`r"); $i += 2 }
      elseif ($n -eq 't') { [void]$sb.Append("`t"); $i += 2 }
      elseif ($n -eq '"') { [void]$sb.Append('"');  $i += 2 }
      elseif ($n -eq '\') { [void]$sb.Append('\');  $i += 2 }
      elseif ($n -eq 'u') {
        if (($i + 5) -lt $s.Length) {
          try { [void]$sb.Append([char][Convert]::ToInt32($s.Substring($i + 2, 4), 16)); $i += 6; continue } catch { }
        }
        [void]$sb.Append($c); $i += 1
      }
      else                { [void]$sb.Append($n);   $i += 2 }
    } else { [void]$sb.Append($c); $i += 1 }
  }
  return $sb.ToString()
}

function Parse-JsObj([string]$text, [string]$varName) {
  $i = $text.IndexOf('window.' + $varName)
  if ($i -lt 0) { return $null }
  $b0 = $text.IndexOf('{', $i)
  if ($b0 -lt 0) { return $null }
  $depth = 0; $inStr = $false; $j = $b0
  while ($j -lt $text.Length) {
    $c = $text[$j]
    if ($inStr) {
      if ($c -eq '\') { $j += 2; continue }
      if ($c -eq '"') { $inStr = $false }
      $j += 1; continue
    }
    if ($c -eq '"') { $inStr = $true; $j += 1; continue }
    if ($c -eq '{') { $depth += 1 }
    elseif ($c -eq '}') {
      $depth -= 1
      if ($depth -eq 0) { return $text.Substring($b0, $j - $b0 + 1) }
    }
    $j += 1
  }
  return $null
}

Write-Host "Читаю data.json (файл большой, займёт до минуты)..." -ForegroundColor DarkGray
$dataText = [System.IO.File]::ReadAllText("$PWD\data.json")
$data = $dataText | ConvertFrom-Json

$descText = [System.IO.File]::ReadAllText("$PWD\descriptions.js")
$descObj = Parse-JsObj $descText 'TAG_DESCRIPTIONS'
$descMap = @{}
if ($descObj) {
  foreach ($m in [regex]::Matches($descObj, '"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"')) {
    $descMap[(Unesc-Js $m.Groups[1].Value)] = Unesc-Js $m.Groups[2].Value
  }
}
$aliasObj = Parse-JsObj $descText 'TAG_ALIASES'
$aliasMap = @{}
if ($aliasObj) {
  foreach ($m in [regex]::Matches($aliasObj, '"((?:[^"\\]|\\.)*)"\s*:\s*\[((?:[^\]]|\\.)*)\]')) {
    $vals = New-Object System.Collections.Generic.List[string]
    foreach ($v in [regex]::Matches($m.Groups[2].Value, '"((?:[^"\\]|\\.)*)"')) { [void]$vals.Add((Unesc-Js $v.Groups[1].Value)) }
    if ($vals.Count -gt 0) { $aliasMap[(Unesc-Js $m.Groups[1].Value)] = ($vals -join ', ') }
  }
}

$rows = New-Object System.Collections.Generic.List[object]
foreach ($br in @($data.branches)) {
  foreach ($sub in @(@($br.subs))) {
    foreach ($tag in @(@($sub.tags))) {
      $name = [string]$tag.o
      $d = ''; if ($descMap.ContainsKey($name)) { $d = [string]$descMap[$name] }
      $a = ''; if ($aliasMap.ContainsKey($name)) { $a = [string]$aliasMap[$name] }
      [void]$rows.Add([PSCustomObject]@{
        'Тег' = $name
        'Ветка' = [string]$br.name
        'Подветка' = [string]$sub.name
        'Описание' = $d
        'Алиасы' = $a
        'Тип' = [string]$tag.t
        'Новый тег' = ''
        'Новая ветка' = ''
        'Новая подветка' = ''
      })
    }
  }
}

$rows | Export-Csv -Path "tags_exchange.csv" -NoTypeInformation -Delimiter ';' -Encoding UTF8
$noDesc = @($rows | Where-Object { -not $_.'Описание' })
Write-Host ("Готово: tags_exchange.csv — тегов: {0}, без описания: {1}." -f $rows.Count, $noDesc.Count) -ForegroundColor Green
Write-Host "Открой файл в Excel, правь, сохраняй как «CSV UTF-8 (разделители — точка с запятой)», затем запускай import.bat." -ForegroundColor Cyan
