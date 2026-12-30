# import.ps1 — перенос правок из tags_exchange.csv в data.json и descriptions.js
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path "tags_exchange.csv")) { Write-Host "ОШИБКА: tags_exchange.csv не найден" -ForegroundColor Red; exit 1 }
if (-not (Test-Path "data.json"))         { Write-Host "ОШИБКА: data.json не найден" -ForegroundColor Red; exit 1 }
if (-not (Test-Path "descriptions.js"))   { Write-Host "ОШИБКА: descriptions.js не найден" -ForegroundColor Red; exit 1 }

# --- чтение CSV ---
$rawCsv = [System.IO.File]::ReadAllText("$PWD\tags_exchange.csv")
if (-not $rawCsv.Contains(';')) {
  Write-Host "ОШИБКА: в файле нет разделителя ';'." -ForegroundColor Red
  Write-Host "В Excel сохраняй как «CSV UTF-8 (разделители — точка с запятой)»." -ForegroundColor Yellow
  exit 1
}
if ($rawCsv.Contains([string][char]0xFFFD)) {
  Write-Host "ОШИБКА: в CSV кракозябры — файл не в UTF-8. Пересохрани как «CSV UTF-8»." -ForegroundColor Red
  exit 1
}
$rows = @(Import-Csv -Path "tags_exchange.csv" -Delimiter ';')
if ($rows.Count -eq 0) { Write-Host "CSV пустой." -ForegroundColor Yellow; exit 0 }

function Col($row, [string]$name) {
  $p = $row.PSObject.Properties[$name]
  if ($p) { return ([string]$p.Value).Trim() }
  return ''
}

# --- защита от строк-примеров из шаблона ---
foreach ($r in $rows) {
  if ((Col $r 'Описание').StartsWith('ПРИМЕР') -or (Col $r 'Алиасы').StartsWith('ПРИМЕР')) {
    Write-Host "ОШИБКА: в CSV остались строки-примеры из шаблона (ПРИМЕР...). Удали их и пересохрани файл." -ForegroundColor Red
    exit 1
  }
}

# --- проверка дублей ---
$seen = @{}
foreach ($r in $rows) {
  $t = Col $r 'Тег'
  if (-not $t) { continue }
  $k = $t.ToLower()
  if ($seen.ContainsKey($k)) {
    Write-Host ("ОШИБКА: тег «{0}» встречается в CSV больше одного раза. Правки не внесены." -f $t) -ForegroundColor Red
    exit 1
  }
  $seen[$k] = $true
}

# --- загрузка данных ---
Write-Host "Читаю data.json (до минуты)..." -ForegroundColor DarkGray
$data = [System.IO.File]::ReadAllText("$PWD\data.json") | ConvertFrom-Json
$script:descText = [System.IO.File]::ReadAllText("$PWD\descriptions.js")

function Esc-Js([string]$s) {
  $s = $s.Replace('\', '\\')
  $s = $s.Replace('"', '\"')
  $s = $s.Replace("`r", '\r')
  $s = $s.Replace("`n", '\n')
  return $s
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

# --- описания (по образцу tags.ps1) ---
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
  return $true
}

function Remove-Desc([string]$tag) {
  $ek = [regex]::Escape((Esc-Js $tag))
  $pat = '\s*"' + $ek + '"\s*:\s*"(?:[^"\\]|\\.)*",?'
  $re = New-Object System.Text.RegularExpressions.Regex($pat)
  if ($re.IsMatch($script:descText)) {
    $script:descText = $re.Replace($script:descText, '', 1)
    return $true
  }
  return $false
}

function Rename-DescKey([string]$old, [string]$new) {
  $eo = Esc-Js $old
  $en = Esc-Js $new
  $pat = '"' + [regex]::Escape($eo) + '"(\s*:\s*")'
  $re = New-Object System.Text.RegularExpressions.Regex($pat)
  if ($re.IsMatch($script:descText)) {
    $script:descText = $re.Replace($script:descText, { param($m) ('"' + $en + '"' + $m.Groups[1].Value) }, 1)
    return $true
  }
  return $false
}

# --- алиасы (по образцу tags.ps1) ---
$aliasDict = New-Object 'System.Collections.Generic.Dictionary[string,System.Collections.Generic.List[string]]' ([System.StringComparer]::OrdinalIgnoreCase)
foreach ($m in [regex]::Matches((Parse-JsObj $script:descText 'TAG_ALIASES' ), '"((?:[^"\\]|\\.)*)"\s*:\s*\[((?:[^\]]|\\.)*)\]')) {
  $k = Unesc-Js $m.Groups[1].Value
  $arr = New-Object System.Collections.Generic.List[string]
  foreach ($v in [regex]::Matches($m.Groups[2].Value, '"((?:[^"\\]|\\.)*)"')) { [void]$arr.Add((Unesc-Js $v.Groups[1].Value)) }
  if (-not $aliasDict.ContainsKey($k)) { $aliasDict[$k] = $arr }
}

function Save-AliasesMap($map) {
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
    $script:descText = $t.TrimEnd() + "`r`n`r`n// Слова для поиска (алиасы)`r`n" + $newBlock + "`r`n"
  }
}

# --- индекс тегов ---
$tagIndex = @{}
$branchByName = @{}
foreach ($br in @($data.branches)) {
  $bn = [string]$br.name
  if (-not $branchByName.ContainsKey($bn.ToLower())) { $branchByName[$bn.ToLower()] = $br }
  foreach ($sub in @(@($br.subs))) {
    foreach ($tag in @(@($sub.tags))) {
      $k = ([string]$tag.o).ToLower()
      if (-not $tagIndex.ContainsKey($k)) { $tagIndex[$k] = @{ tag = $tag; sub = $sub; br = $br; origBr = [string]$br.name; origSub = [string]$sub.name } }
    }
  }
}

# --- разбор намерений по строкам ---
$branchRows = @{}
$subRows = @{}
foreach ($r in $rows) {
  $b = Col $r 'Ветка'; $s = Col $r 'Подветка'
  if ($b) {
    if (-not $branchRows.ContainsKey($b)) { $branchRows[$b] = New-Object System.Collections.Generic.List[object] }
    [void]$branchRows[$b].Add($r)
  }
  if ($b -and $s) {
    $key = $b + '|' + $s
    if (-not $subRows.ContainsKey($key)) { $subRows[$key] = New-Object System.Collections.Generic.List[object] }
    [void]$subRows[$key].Add($r)
  }
}

# переименование ветки: во ВСЕХ строках этой ветки заполнена одна и та же Новая ветка
$branchRenames = @{}
foreach ($b in @($branchRows.Keys)) {
  $all = @($branchRows[$b])
  $news = @($all | ForEach-Object { Col $_ 'Новая ветка' } | Where-Object { $_ -and $_ -ine $b })
  if ($news.Count -gt 0 -and $news.Count -eq $all.Count) {
    $uniq = @($news | Sort-Object -Unique)
    if ($uniq.Count -eq 1) { $branchRenames[$b] = $uniq[0] }
  }
}

# переименование подветки: во ВСЕХ строках этой подветки заполнена одна и та же Новая подветка
$subRenames = @{}
foreach ($key in @($subRows.Keys)) {
  $parts = $key.Split('|')
  $all = @($subRows[$key])
  $news = @($all | ForEach-Object { Col $_ 'Новая подветка' } | Where-Object { $_ -and $_ -ine $parts[1] })
  if ($news.Count -gt 0 -and $news.Count -eq $all.Count) {
    $uniq = @($news | Sort-Object -Unique)
    if ($uniq.Count -eq 1) { $subRenames[$key] = $uniq[0] }
  }
}

# переименование тегов и новые теги
$tagRenames = New-Object System.Collections.Generic.List[object]
$newTags = New-Object System.Collections.Generic.List[object]
foreach ($r in $rows) {
  $t = Col $r 'Тег'
  if (-not $t) { continue }
  $k = $t.ToLower()
  $ren = Col $r 'Новый тег'
  if ($tagIndex.ContainsKey($k)) {
    if ($ren -and $ren -ine $t) {
      if ($tagIndex.ContainsKey($ren.ToLower())) {
        Write-Host ("ПРОПУСК: переименование «{0}» -> «{1}» конфликтует с существующим тегом." -f $t, $ren) -ForegroundColor Yellow
      } else {
        [void]$tagRenames.Add([PSCustomObject]@{ Old = $t; New = $ren; Row = $r })
      }
    }
  } else {
    $b = Col $r 'Ветка'; $s = Col $r 'Подветка'
    if (-not $b -or -not $s) {
      Write-Host ("ПРОПУСК: тег «{0}» не найден в библиотеке, а ветка/подветка не указаны — не знаю, куда его добавить." -f $t) -ForegroundColor Yellow
    } else {
      [void]$newTags.Add([PSCustomObject]@{ Name = $t; Br = $b; Sub = $s; Row = $r })
    }
  }
}

# --- подтверждения ---
$doRenameBranch = @{}; $doRenameSub = @{}; $doRenameTag = @{}
$pending = ($branchRenames.Count -gt 0) -or ($subRenames.Count -gt 0) -or ($tagRenames.Count -gt 0)
if ($pending) {
  Write-Host ""
  if ($branchRenames.Count -gt 0) {
    Write-Host "Переименование веток:" -ForegroundColor Cyan
    foreach ($k in $branchRenames.Keys) { Write-Host ("  «{0}» -> «{1}»" -f $k, $branchRenames[$k]) }
  }
  if ($subRenames.Count -gt 0) {
    Write-Host "Переименование подветок:" -ForegroundColor Cyan
    foreach ($k in $subRenames.Keys) {
      $p = $k.Split('|')
      Write-Host ("  «{0} / {1}» -> «{2}»" -f $p[0], $p[1], $subRenames[$k])
    }
  }
  if ($tagRenames.Count -gt 0) {
    Write-Host "Переименование тегов:" -ForegroundColor Cyan
    foreach ($tr in $tagRenames) { Write-Host ("  «{0}» -> «{1}»" -f $tr.Old, $tr.New) }
    Write-Host "  (старые имена автоматически останутся в алиасах поиска)" -ForegroundColor DarkGray
  }
  $ans = Read-Host "Применить переименования? (y/n)"
  if ($ans -match '^[yYдД]') {
    $doRenameBranch = $branchRenames
    $doRenameSub = $subRenames
    foreach ($tr in $tagRenames) { $doRenameTag[$tr.Old.ToLower()] = $tr.New }
  } else {
    Write-Host "Переименования отменены — правки не внесены." -ForegroundColor Yellow
    exit 0
  }
}

if ($newTags.Count -gt 0) {
  Write-Host ""
  Write-Host ("Новые теги к добавлению: {0}" -f $newTags.Count) -ForegroundColor Cyan
  $show = 0
  foreach ($nt in $newTags) { Write-Host ("  «{0}» -> {1} / {2}" -f $nt.Name, $nt.Br, $nt.Sub); $show++; if ($show -ge 15) { Write-Host "  ...и ещё"; break } }
  $ans = Read-Host "Добавить их? (y/n)"
  if ($ans -notmatch '^[yYдД]') { $newTags = New-Object System.Collections.Generic.List[object]; Write-Host "Новые теги пропущены." -ForegroundColor Yellow }
}

# --- применение структурных правок ---
$structChanged = $false

foreach ($k in $doRenameBranch.Keys) {
  if ($branchByName.ContainsKey($k.ToLower())) {
    $branchByName[$k.ToLower()].name = $doRenameBranch[$k]
    Write-Host ("Ветка: «{0}» -> «{1}»" -f $k, $doRenameBranch[$k]) -ForegroundColor Green
    $structChanged = $true
  }
}
foreach ($key in $doRenameSub.Keys) {
  $p = $key.Split('|')
  $br = $branchByName[$p[0].ToLower()]
  if ($br) {
    foreach ($sub in @(@($br.subs))) {
      if ([string]$sub.name -ieq $p[1]) { $sub.name = $doRenameSub[$key]; Write-Host ("Подветка: «{0} / {1}» -> «{2}»" -f $p[0], $p[1], $doRenameSub[$key]) -ForegroundColor Green; $structChanged = $true; break }
    }
  }
}

function Find-Branch([string]$name) {
  $l = $name.ToLower()
  if ($branchByName.ContainsKey($l)) { return $branchByName[$l] }
  foreach ($br in @($data.branches)) { if ([string]$br.name -ieq $name) { return $br } }
  foreach ($old in $doRenameBranch.Keys) {
    if ($old.ToLower() -eq $l) { return $branchByName[$old.ToLower()] }
  }
  return $null
}

function Find-Sub($br, [string]$name) {
  foreach ($sub in @(@($br.subs))) { if ([string]$sub.name -ieq $name) { return $sub } }
  return $null
}

function New-SubObj([string]$name) {
  $o = New-Object PSObject
  Add-Member -InputObject $o -MemberType NoteProperty -Name 'name' -Value $name
  Add-Member -InputObject $o -MemberType NoteProperty -Name 'desc' -Value ''
  Add-Member -InputObject $o -MemberType NoteProperty -Name 'tags' -Value @()
  return $o
}

function Detach-Tag($tagObj) {
  foreach ($br in @($data.branches)) {
    foreach ($sub in @(@($br.subs))) {
      $arr = @(@($sub.tags) | Where-Object { ([string]$_.o) -ine ([string]$tagObj.o) })
      if (@($arr).Count -ne @(@($sub.tags)).Count) {
        $sub.tags = @($arr)
        return $true
      }
    }
  }
  return $false
}

$moved = 0
foreach ($r in $rows) {
  $t = Col $r 'Тег'
  if (-not $t) { continue }
  $k = $t.ToLower()
  if (-not $tagIndex.ContainsKey($k)) { continue }
  $info = $tagIndex[$k]
  $tagObj = $info.tag; $curSub = $info.sub; $curBr = $info.br

  $newB = Col $r 'Новая ветка'
  $newS = Col $r 'Новая подветка'
  $isRenameVote = $false
  if ($newB -and $doRenameBranch.ContainsKey($info.origBr)) { $isRenameVote = $true }
  if ($newS -and $doRenameSub.ContainsKey(($info.origBr + '|' + $info.origSub))) { $isRenameVote = $true }
  if ($isRenameVote) { continue }

  if ($newS -and $newS -ine ([string]$curSub.name)) {
    $targetBr = $curBr
    if ($newB -and $newB -ine ([string]$curBr.name)) {
      $tb = Find-Branch $newB
      if (-not $tb) {
        Write-Host ("ПРОПУСК: ветка «{0}» не найдена для переноса тега «{1}»." -f $newB, $t) -ForegroundColor Yellow
        continue
      }
      $targetBr = $tb
    }
    if (([string]$targetBr.name) -ine ([string]$curBr.name)) { [void](Detach-Tag $tagObj) }
    else {
      $curSub.tags = @(@($curSub.tags) | Where-Object { ([string]$_.o) -ine ([string]$tagObj.o) })
    }
    $dstSub = Find-Sub $targetBr $newS
    if (-not $dstSub) { $dstSub = New-SubObj $newS; $targetBr.subs = @(@($targetBr.subs) + $dstSub); Write-Host ("Создана подветка: «{0}» в ветке «{1}»" -f $newS, $targetBr.name) -ForegroundColor Cyan }
    $dstSub.tags = @(@($dstSub.tags) + $tagObj)
    $info.sub = $dstSub; $info.br = $targetBr
    Write-Host ("Перенос: «{0}» -> {1} / {2}" -f $t, $targetBr.name, $newS) -ForegroundColor Green
    $moved++; $structChanged = $true
  }
}

# --- новые теги ---
$added = 0
foreach ($nt in $newTags) {
  $name = $nt.Name
  $type = Col $nt.Row 'Тип'
  if (-not $type) { $type = 'Прочее' }
  $br = Find-Branch $nt.Br
  if (-not $br) {
    $br = New-Object PSObject
    Add-Member -InputObject $br -MemberType NoteProperty -Name 'name' -Value $nt.Br
    Add-Member -InputObject $br -MemberType NoteProperty -Name 'desc' -Value ''
    Add-Member -InputObject $br -MemberType NoteProperty -Name 'subs' -Value @()
    $data.branches = @(@($data.branches) + $br)
    $branchByName[$nt.Br.ToLower()] = $br
    Write-Host ("Создана ветка: «{0}»" -f $nt.Br) -ForegroundColor Cyan
  }
  $sub = Find-Sub $br $nt.Sub
  if (-not $sub) { $sub = New-SubObj $nt.Sub; $br.subs = @(@($br.subs) + $sub); Write-Host ("Создана подветка: «{0}» в ветке «{1}»" -f $nt.Sub, $nt.Br) -ForegroundColor Cyan }
  $obj = New-Object PSObject
  Add-Member -InputObject $obj -MemberType NoteProperty -Name 'o' -Value $name
  Add-Member -InputObject $obj -MemberType NoteProperty -Name 't' -Value $type
  $sub.tags = @(@($sub.tags) + $obj)
  $tagIndex[$name.ToLower()] = @{ tag = $obj; sub = $sub; br = $br }
  Write-Host ("Добавлен тег: «{0}» -> {1} / {2}" -f $name, $nt.Br, $nt.Sub) -ForegroundColor Green
  $added++; $structChanged = $true
}

# --- описания и алиасы ---
$descChanged = 0; $aliasChanged = 0
foreach ($r in $rows) {
  $t = Col $r 'Тег'
  if (-not $t) { continue }
  $k = $t.ToLower()

  $effective = $t
  if ($doRenameTag.ContainsKey($k)) {
    $newName = $doRenameTag[$k]
    $info = $tagIndex[$k]
    $info.tag.o = $newName
    [void](Rename-DescKey $t $newName)
    if ($aliasDict.ContainsKey($t)) { $lst = $aliasDict[$t]; $aliasDict.Remove($t) } else { $lst = New-Object System.Collections.Generic.List[string] }
    $hasOld = $false
    foreach ($x in @($lst)) { if ([string]$x -ieq $t) { $hasOld = $true } }
    if (-not $hasOld) { [void]$lst.Add($t) }
    $aliasDict[$newName] = $lst
    $tagIndex.Remove($k)
    $tagIndex[$newName.ToLower()] = $info
    Write-Host ("Переименован тег: «{0}» -> «{1}»" -f $t, $newName) -ForegroundColor Green
    $effective = $newName
    $structChanged = $true
  }

  $newDesc = Col $r 'Описание'
  if ($newDesc) {
    if ($newDesc -eq '-') {
      if (Remove-Desc $effective) { Write-Host ("Описание снято: «{0}»" -f $effective) -ForegroundColor Green; $descChanged++ }
    } else {
      $cur = ''
      if ($descMap.ContainsKey($effective)) { $cur = [string]$descMap[$effective] }
      if ($cur -cne $newDesc) {
        if (Set-Desc $effective $newDesc) { $descMap[$effective] = $newDesc; $descChanged++ }
      }
    }
  }

  $newAlias = Col $r 'Алиасы'
  if ($newAlias) {
    $list = New-Object System.Collections.Generic.List[string]
    if ($newAlias -ne '-') {
      foreach ($p in $newAlias.Split(',')) { $p = $p.Trim(); if ($p) { [void]$list.Add($p) } }
    }
    $curList = $null
    if ($aliasDict.ContainsKey($effective)) { $curList = $aliasDict[$effective] }
    $curStr = ''; if ($curList) { $curStr = (@($curList) -join ', ') }
    $newStr = (@($list) -join ', ')
    if ($curStr -cne $newStr -and ($newStr -or ($curList -and $curList.Count -gt 0))) {
      $aliasDict[$effective] = $list
      Write-Host ("Алиасы «{0}»: {1}" -f $effective, ($(if ($newStr) { $newStr } else { 'очищены' }))) -ForegroundColor Green
      $aliasChanged++
    }
  }
}

# --- запись файлов ---
if ($structChanged) {
  Write-Host "Пересобираю data.json (до минуты)..." -ForegroundColor DarkGray
  $json = $data | ConvertTo-Json -Depth 10
  [System.IO.File]::WriteAllText("$PWD\data.json", $json, (New-Object System.Text.UTF8Encoding($true)))
}

if ($descChanged -gt 0 -or $aliasChanged -gt 0) {
  # чистка висячей запятой после удалений
  $script:descText = [regex]::Replace($script:descText, ',\s*(\r?\n\s*\})', '$1')
  if ($aliasDict.Count -gt 0 -or $script:descText.Contains('window.TAG_ALIASES')) { Save-AliasesMap $aliasDict }
  [System.IO.File]::WriteAllText("$PWD\descriptions.js", $script:descText, (New-Object System.Text.UTF8Encoding($false)))
}

Write-Host ""
Write-Host ("Итог: перенесено {0}, добавлено {1}, изменено описаний {2}, изменено наборов алиасов {3}." -f $moved, $added, $descChanged, $aliasChanged) -ForegroundColor Cyan

if ($structChanged -or $descChanged -gt 0 -or $aliasChanged -gt 0) {
  $ans = Read-Host "Залить на GitHub? (y/n)"
  if ($ans -match '^[yYдД]') {
    git add -A
    git commit -m "Импорт правок из tags_exchange.csv: описания, алиасы, структура"
    git push
    Write-Host "Залито. Сайт обновится через 1-3 минуты; на телефоне обнови с ?v=1." -ForegroundColor Cyan
  } else {
    Write-Host "Заливка отложена — изменения лежат локально, запусти import.bat ещё раз и ответь y, или сделай git push сам." -ForegroundColor Yellow
  }
} else {
  Write-Host "Изменений не найдено — файлы не тронуты." -ForegroundColor Yellow
}
