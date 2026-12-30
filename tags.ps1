# tags.ps1 — конструктор библиотеки тегов Treblo (меню в консоли)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if (-not $root) { $root = (Get-Location).Path }
Set-Location $root
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
try { [Console]::InputEncoding  = [System.Text.Encoding]::UTF8 } catch {}

# --- файлы ---
$dataFile = $null
if (Test-Path 'data.json') { $dataFile = 'data.json' }
elseif (Test-Path 'data.txt') { $dataFile = 'data.txt' }
if (-not $dataFile) { Write-Host 'ОШИБКА: не найден data.json' -ForegroundColor Red; exit 1 }
$descFile = 'descriptions.js'
if (-not (Test-Path $descFile)) { Write-Host 'ОШИБКА: не найден descriptions.js' -ForegroundColor Red; exit 1 }

# --- бэкап перед сессией ---
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
New-Item -ItemType Directory -Force -Path "_backup\$stamp" | Out-Null
Copy-Item $dataFile "_backup\$stamp\" -ErrorAction SilentlyContinue
Copy-Item $descFile "_backup\$stamp\" -ErrorAction SilentlyContinue
Write-Host ("Бэкап сделан: _backup\" + $stamp) -ForegroundColor DarkGray

# --- загрузка данных ---
$raw = [System.IO.File]::ReadAllText("$root\$dataFile", [System.Text.Encoding]::UTF8)
try {
  $script:data = $raw | ConvertFrom-Json
} catch {
  Write-Host ("ОШИБКА: " + $dataFile + " не читается: " + $_.Exception.Message) -ForegroundColor Red
  Write-Host 'Если файл вырос больше 2 МБ — запусти через PowerShell 7: pwsh -File tags.ps1'
  exit 1
}
$script:data.branches = [System.Collections.Generic.List[object]]@($script:data.branches)
foreach ($br in $script:data.branches) {
  if ($br.subs) { $br.subs = [System.Collections.Generic.List[object]]@($br.subs) } else { $br.subs = New-Object System.Collections.Generic.List[object] }
  foreach ($s in $br.subs) {
    if ($s.tags) { $s.tags = [System.Collections.Generic.List[object]]@($s.tags) } else { $s.tags = New-Object System.Collections.Generic.List[object] }
  }
}

# --- текст descriptions.js в памяти ---
$script:descText = [System.IO.File]::ReadAllText("$root\$descFile", [System.Text.Encoding]::UTF8)

function Esc-Js([string]$s) { return $s.Replace('\', '\\').Replace('"', '\"') }

function Save-Data {
  Write-Host 'Сохраняю данные (это может занять до минуты)...' -ForegroundColor DarkGray
  $json = ConvertTo-Json -InputObject $script:data -Depth 12
  $json = [regex]::Replace($json, '\\u([0-9a-fA-F]{4})', { param($m) [char][Convert]::ToInt32($m.Groups[1].Value, 16) })
  [System.IO.File]::WriteAllText("$root\$dataFile", $json, (New-Object System.Text.UTF8Encoding($true)))
  Write-Host 'Данные сохранены.' -ForegroundColor Green
}

function Save-DescFile {
  [System.IO.File]::WriteAllText("$root\$descFile", $script:descText, (New-Object System.Text.UTF8Encoding($false)))
}

# --- описания ---
function Get-DescMap {
  $t = $script:descText
  $i0 = $t.IndexOf('window.TAG_DESCRIPTIONS')
  if ($i0 -lt 0) { return @{} }
  $i1 = $t.IndexOf('};', $i0)
  if ($i1 -lt 0) { $i1 = $t.Length }
  $block = $t.Substring($i0, $i1 - $i0)
  $map = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::OrdinalIgnoreCase)
  foreach ($m in [regex]::Matches($block, '"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"')) {
    $k = $m.Groups[1].Value.Replace('\"', '"').Replace('\\', '\')
    $v = $m.Groups[2].Value.Replace('\"', '"').Replace('\\', '\')
    if (-not $map.ContainsKey($k)) { $map[$k] = $v }
  }
  return $map
}

function Set-Desc([string]$tag, [string]$desc) {
  $ek = Esc-Js $tag
  $ev = Esc-Js $desc
  $pat = '"' + [regex]::Escape($ek) + '"\s*:\s*"((?:[^"\\]|\\.)*)"'
  $re = New-Object System.Text.RegularExpressions.Regex($pat)
  if ($re.IsMatch($script:descText)) {
    $script:descText = $re.Replace($script:descText, { param($m) ('"' + $ek + '": "' + $ev + '"') }, 1)
  } else {
    $anchor = 'window.TAG_DESCRIPTIONS = {'
    $idx = $script:descText.IndexOf($anchor)
    if ($idx -lt 0) { Write-Host 'ОШИБКА: не найден объект TAG_DESCRIPTIONS' -ForegroundColor Red; return $false }
    $ins = $anchor + "`r`n  " + '"' + $ek + '": "' + $ev + '",'
    $script:descText = $script:descText.Substring(0, $idx) + $ins + $script:descText.Substring($idx + $anchor.Length)
  }
  Save-DescFile
  return $true
}

function Rename-DescKey([string]$old, [string]$new) {
  $eo = Esc-Js $old
  $en = Esc-Js $new
  $pat = '"' + [regex]::Escape($eo) + '"(\s*:\s*")'
  $re = New-Object System.Text.RegularExpressions.Regex($pat)
  if ($re.IsMatch($script:descText)) {
    $script:descText = $re.Replace($script:descText, { param($m) ('"' + $en + '"' + $m.Groups[1].Value) }, 1)
    Save-DescFile
    return $true
  }
  return $false
}

# --- алиасы (слова поиска) ---
function Get-AliasMap {
  $map = New-Object 'System.Collections.Generic.Dictionary[string,System.Collections.Generic.List[string]]' ([System.StringComparer]::OrdinalIgnoreCase)
  $t = $script:descText
  $i0 = $t.IndexOf('window.TAG_ALIASES')
  if ($i0 -lt 0) { return $map }
  $i1 = $t.IndexOf('};', $i0)
  if ($i1 -lt 0) { $i1 = $t.Length }
  $block = $t.Substring($i0, $i1 - $i0)
  foreach ($m in [regex]::Matches($block, '"((?:[^"\\]|\\.)*)"\s*:\s*\[((?:[^\]]|\\.)*)\]')) {
    $k = $m.Groups[1].Value.Replace('\"', '"').Replace('\\', '\')
    $arr = New-Object System.Collections.Generic.List[string]
    foreach ($v in [regex]::Matches($m.Groups[2].Value, '"((?:[^"\\]|\\.)*)"')) {
      $arr.Add($v.Groups[1].Value.Replace('\"', '"').Replace('\\', '\'))
    }
    $map[$k] = $arr
  }
  return $map
}

function Save-Aliases($map) {
  $items = foreach ($k in $map.Keys) {
    $vals = @($map[$k]) | ForEach-Object { '"' + (Esc-Js ([string]$_)) + '"' }
    '  "' + (Esc-Js $k) + '": [' + ($vals -join ', ') + ']'
  }
  $newBlock = "window.TAG_ALIASES = {`r`n" + ($items -join ",`r`n") + "`r`n};"
  $t = $script:descText
  $i0 = $t.IndexOf('window.TAG_ALIASES')
  if ($i0 -ge 0) {
    $i1 = $t.IndexOf('};', $i0)
    if ($i1 -lt 0) { $i1 = $t.Length }
    $script:descText = $t.Substring(0, $i0) + $newBlock + $t.Substring($i1 + 2)
  } else {
    $script:descText = $t.TrimEnd() + "`r`n`r`n// Слова для поиска (алиасы): синонимы тегов`r`n" + $newBlock + "`r`n"
  }
  Save-DescFile
}

# --- утилиты выбора ---
function Read-Int([string]$prompt, $max) {
  while ($true) {
    $s = Read-Host $prompt
    $n = 0
    if ([int]::TryParse($s, [ref]$n) -and $n -ge 1 -and $n -le $max) { return $n }
    Write-Host 'Введи номер из списка.' -ForegroundColor Yellow
  }
}

function Show-Branches {
  $i = 0
  foreach ($br in $script:data.branches) {
    $i++
    $cnt = 0
    foreach ($s in $br.subs) { $cnt += $s.tags.Count }
    Write-Host ("  {0}. {1}  ({2} тегов)" -f $i, $br.name, $cnt)
  }
}

function Show-Subs($br) {
  $i = 0
  foreach ($s in $br.subs) {
    $i++
    Write-Host ("  {0}. {1}  ({2} тегов)" -f $i, $s.name, $s.tags.Count)
  }
}

# ---------- меню ----------
$total = 0
foreach ($br in $script:data.branches) { foreach ($s in $br.subs) { $total += $s.tags.Count } }
Write-Host ''
Write-Host ('Каталог: веток ' + $script:data.branches.Count + ', тегов всего ' + $total)
Write-Host ''

while ($true) {
  Write-Host ''
  Write-Host '=== Конструктор библиотеки тегов ===' -ForegroundColor Cyan
  Write-Host ' 1) Обзор: ветки и подветки, покрытие описаниями'
  Write-Host ' 2) Найти тег по слову'
  Write-Host ' 3) Описание тега: посмотреть / изменить / дописать'
  Write-Host ' 4) Слова поиска (алиасы): посмотреть / задать'
  Write-Host ' 5) Группы: переименовать ветку или подветку'
  Write-Host ' 6) Добавить тег'
  Write-Host ' 7) Переименовать тег'
  Write-Host ' 8) Перенести тег в другую подветку'
  Write-Host ' 9) Список тегов без описания -> missing_desc.txt'
  Write-Host '10) Залить изменения на GitHub'
  Write-Host '11) Открыть выгрузку в Excel (tags_exchange.csv)'
Write-Host ' 0) Выход'
  $c = Read-Host 'Выбери пункт'
if ($c -eq '11') {
  $csvFile = Join-Path $PSScriptRoot 'tags_exchange.csv'
  if (Test-Path $csvFile) {
    Write-Host "Открываю выгрузку в программе по умолчанию (Excel)..."
    Start-Process $csvFile
  } else {
    Write-Host "tags_exchange.csv не найден — сначала сделай экспорт (export.bat)" -ForegroundColor Yellow
  }
  continue
}

  switch ($c) {
    '1' {
      $descMap = Get-DescMap
      $i = 0
      foreach ($br in $script:data.branches) {
        $i++
        $cnt = 0; $miss = 0
        foreach ($s in $br.subs) {
          $cnt += $s.tags.Count
          foreach ($t in $s.tags) { if (-not $descMap.ContainsKey($t.o)) { $miss++ } }
        }
        Write-Host ("  {0}. {1}: {2} тегов, без описания {3}" -f $i, $br.name, $cnt, $miss)
        $j = 0
        foreach ($s in $br.subs) {
          $j++
          $m2 = 0
          foreach ($t in $s.tags) { if (-not $descMap.ContainsKey($t.o)) { $m2++ } }
          Write-Host ("      {0}.{1} {2}: {3} тегов, без описания {4}" -f $i, $j, $s.name, $s.tags.Count, $m2)
        }
      }
    }

    '2' {
      $q = (Read-Host 'Что искать').Trim()
      if (-not $q) { break }
      $descMap = Get-DescMap
      $found = New-Object System.Collections.Generic.List[object]
      foreach ($br in $script:data.branches) {
        foreach ($s in $br.subs) {
          foreach ($t in $s.tags) {
            if ($t.o -like ('*' + $q + '*')) { $found.Add(@{ br = $br; sub = $s; tag = $t }) }
          }
        }
      }
      if ($found.Count -eq 0) { Write-Host 'Ничего не найдено.' -ForegroundColor Yellow; break }
      $n = [Math]::Min(40, $found.Count)
      for ($k = 0; $k -lt $n; $k++) {
        $e = $found[$k]
        $has = 'нет описания'
        if ($descMap.ContainsKey($e.tag.o)) { $has = 'описание есть' }
        Write-Host ("  {0}. {1} / {2} / {3}  [{4}]" -f ($k + 1), $e.br.name, $e.sub.name, $e.tag.o, $has)
      }
      if ($found.Count -gt $n) { Write-Host ('  ...и ещё ' + ($found.Count - $n) + ' совпадений — уточни запрос') -ForegroundColor DarkGray }
    }

    '3' {
      $tag = (Read-Host 'Имя тега (как в каталоге, можно строчными)').Trim()
      if (-not $tag) { break }
      $descMap = Get-DescMap
      $cur = ''
      if ($descMap.ContainsKey($tag)) { $cur = $descMap[$tag] }
      if ($cur) {
        Write-Host ('Текущее описание: ' + $cur) -ForegroundColor DarkGray
      } else {
        Write-Host 'Описания пока нет.' -ForegroundColor Yellow
      }
      $new = Read-Host "Новое описание (Enter — отмена, начать с '+ ' — дописать к текущему)"
      $new = $new.Trim()
      if (-not $new) { Write-Host 'Отменено.'; break }
      if ($new.StartsWith('+')) {
        $add = $new.Substring(1).Trim()
        if (-not $add) { Write-Host 'Отменено.'; break }
        $final = if ($cur) { $cur.TrimEnd() + ' ' + $add } else { $add }
      } else { $final = $new }
      if (Set-Desc $tag $final) { Write-Host 'Описание записано в descriptions.js' -ForegroundColor Green }
    }

    '4' {
      $tag = (Read-Host 'Имя тега').Trim()
      if (-not $tag) { break }
      $amap = Get-AliasMap
      $cur = ''
      if ($amap.ContainsKey($tag) -and $amap[$tag].Count) { $cur = ($amap[$tag] -join ', ') }
      if ($cur) { Write-Host ('Текущие алиасы: ' + $cur) -ForegroundColor DarkGray } else { Write-Host 'Алиасов нет.' -ForegroundColor Yellow }
      $new = Read-Host "Алиасы через запятую (Enter — отмена, начать с '+ ' — дописать)"
      $new = $new.Trim()
      if (-not $new) { Write-Host 'Отменено.'; break }
      $list = New-Object System.Collections.Generic.List[string]
      if ($amap.ContainsKey($tag)) { foreach ($a in $amap[$tag]) { $list.Add($a) } }
      if ($new.StartsWith('+')) {
        $part = $new.Substring(1).Trim()
        if (-not $part) { Write-Host 'Отменено.'; break }
      } else {
        $list.Clear(); $part = $new
      }
      foreach ($a in ($part -split ',')) {
        $a = $a.Trim()
        if ($a -and -not $list.Contains($a)) { $list.Add($a) }
      }
      if ($list.Count -eq 0) { Write-Host 'Список пуст — ничего не записано.'; break }
      $amap[$tag] = $list
      Save-Aliases $amap
      Write-Host ('Алиасы записаны: ' + ($list -join ', ')) -ForegroundColor Green
      Write-Host 'Чтобы алиасы заработали в поиске на сайте, пришли мне search.js — подключу их к поиску.' -ForegroundColor Yellow
    }

    '5' {
      Write-Host 'Ветки:' -ForegroundColor Cyan
      Show-Branches
      $bi = Read-Int 'Номер ветки' $script:data.branches.Count
      $br = $script:data.branches[$bi - 1]
      $what = Read-Host "Переименовать саму ветку (в) или подветку (п)? (в/п)"
      if ($what -eq 'в') {
        Write-Host ('Текущее имя: ' + $br.name)
        $nn = (Read-Host 'Новое имя ветки').Trim()
        if (-not $nn) { Write-Host 'Отменено.'; break }
        $br.name = $nn
        $nd = (Read-Host 'Новое описание ветки (Enter — оставить старое)').Trim()
        if ($nd) { $br.desc = $nd }
        Save-Data
        Write-Host 'Ветка переименована.' -ForegroundColor Green
      } elseif ($what -eq 'п') {
        Write-Host 'Подветки:'
        Show-Subs $br
        $si = Read-Int 'Номер подветки' $br.subs.Count
        $s = $br.subs[$si - 1]
        Write-Host ('Текущее имя: ' + $s.name)
        $nn = (Read-Host 'Новое имя подветки').Trim()
        if (-not $nn) { Write-Host 'Отменено.'; break }
        $s.name = $nn
        $nd = (Read-Host 'Новое описание подветки (Enter — оставить старое)').Trim()
        if ($nd) { $s.desc = $nd }
        Save-Data
        Write-Host 'Подветка переименована.' -ForegroundColor Green
      } else { Write-Host 'Отменено.' }
    }

    '6' {
      Write-Host 'Ветки:' -ForegroundColor Cyan
      Show-Branches
      $bi = Read-Int 'Номер ветки' $script:data.branches.Count
      $br = $script:data.branches[$bi - 1]
      Show-Subs $br
      $si = Read-Int 'Номер подветки' $br.subs.Count
      $s = $br.subs[$si - 1]
      $name = (Read-Host 'Имя нового тега').Trim()
      if (-not $name) { Write-Host 'Отменено.'; break }
      $dup = $false
      foreach ($b2 in $script:data.branches) { foreach ($s2 in $b2.subs) { foreach ($t2 in $s2.tags) { if ($t2.o -ieq $name) { $dup = $true } } } }
      if ($dup) { Write-Host 'Такой тег уже есть в каталоге.' -ForegroundColor Yellow; break }
      $type = (Read-Host "Тип (Enter = Жанр)").Trim()
      if (-not $type) { $type = 'Жанр' }
      $s.tags.Add([pscustomobject]@{ o = $name; t = $type })
      $d = (Read-Host 'Описание (Enter — без описания)').Trim()
      if ($d) { [void](Set-Desc $name $d) }
      Save-Data
      Write-Host ('Тег "' + $name + '" добавлен в ' + $br.name + ' / ' + $s.name) -ForegroundColor Green
    }

    '7' {
      $tag = (Read-Host 'Имя тега, который переименовать').Trim()
      if (-not $tag) { break }
      $found = New-Object System.Collections.Generic.List[object]
      foreach ($br in $script:data.branches) {
        foreach ($s in $br.subs) {
          foreach ($t in $s.tags) { if ($t.o -ieq $tag) { $found.Add(@{ br = $br; sub = $s; tag = $t }) } }
        }
      }
      if ($found.Count -eq 0) { Write-Host 'Тег не найден.' -ForegroundColor Yellow; break }
      for ($k = 0; $k -lt $found.Count; $k++) {
        $e = $found[$k]
        Write-Host ("  {0}. {1} / {2}" -f ($k + 1), $e.br.name, $e.sub.name)
      }
      $pick = Read-Int 'Какой экземпляр переименовать' $found.Count
      $nn = (Read-Host 'Новое имя тега').Trim()
      if (-not $nn) { Write-Host 'Отменено.'; break }
      $e = $found[$pick - 1]
      $old = $e.tag.o
      $e.tag.o = $nn
      Save-Data
      [void](Rename-DescKey $old $nn)
      $amap = Get-AliasMap
      if ($amap.ContainsKey($old)) {
        $amap[$nn] = $amap[$old]
        $amap.Remove($old)
        Save-Aliases $amap
      }
      Write-Host ('Тег переименован: ' + $old + ' -> ' + $nn) -ForegroundColor Green
    }

    '8' {
      $tag = (Read-Host 'Имя тега, который перенести').Trim()
      if (-not $tag) { break }
      $found = New-Object System.Collections.Generic.List[object]
      foreach ($br in $script:data.branches) {
        foreach ($s in $br.subs) {
          foreach ($t in $s.tags) { if ($t.o -ieq $tag) { $found.Add(@{ br = $br; sub = $s; tag = $t }) } }
        }
      }
      if ($found.Count -eq 0) { Write-Host 'Тег не найден.' -ForegroundColor Yellow; break }
      for ($k = 0; $k -lt $found.Count; $k++) {
        $e = $found[$k]
        Write-Host ("  {0}. сейчас в: {1} / {2}" -f ($k + 1), $e.br.name, $e.sub.name)
      }
      $pick = Read-Int 'Какой экземпляр перенести' $found.Count
      Write-Host 'Куда перенести — выбери ветку:'
      Show-Branches
      $bi = Read-Int 'Номер ветки' $script:data.branches.Count
      $br2 = $script:data.branches[$bi - 1]
      Show-Subs $br2
      $si = Read-Int 'Номер подветки' $br2.subs.Count
      $s2 = $br2.subs[$si - 1]
      $e = $found[$pick - 1]
      $e.sub.tags.Remove($e.tag) | Out-Null
      $s2.tags.Add($e.tag)
      Save-Data
      Write-Host ('Перенесено: ' + $e.br.name + '/' + $e.sub.name + ' -> ' + $br2.name + '/' + $s2.name) -ForegroundColor Green
    }

    '9' {
      $descMap = Get-DescMap
      $lines = New-Object System.Collections.Generic.List[string]
      $cnt = 0
      foreach ($br in $script:data.branches) {
        foreach ($s in $br.subs) {
          foreach ($t in $s.tags) {
            if (-not $descMap.ContainsKey($t.o)) {
              $cnt++
              $lines.Add($br.name + ' / ' + $s.name + ' / ' + $t.o)
            }
          }
        }
      }
      if ($cnt -eq 0) { Write-Host 'Все теги с описаниями!' -ForegroundColor Green; break }
      [System.IO.File]::WriteAllLines("$root\missing_desc.txt", $lines, (New-Object System.Text.UTF8Encoding($true)))
      Write-Host ('Без описаний: ' + $cnt + ' тегов. Список в missing_desc.txt') -ForegroundColor Green
    }

    '10' {
      git add -A
      git commit -m 'Библиотека тегов: правки через tags.bat (описания, группы, алиасы)'
      git push
      Write-Host 'Заливка завершена. На сайте обновится через пару минут (GitHub Pages).' -ForegroundColor Cyan
    }

    '0' { return }
    default { Write-Host 'Нет такого пункта.' -ForegroundColor Yellow }
  }
}
