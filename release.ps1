$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$enc = New-Object System.Text.UTF8Encoding($false)

$vPath = Join-Path $PWD "VERSION.json"
$v = if (Test-Path $vPath) { Get-Content $vPath -Raw -Encoding UTF8 | ConvertFrom-Json } else { [pscustomobject]@{ version="0.9.0"; date=""; changes=@() } }

Write-Host ("Текущая версия: " + $v.version) -ForegroundColor Cyan
$nv = Read-Host "Новая версия (Enter = повысить последнюю цифру)"
if (-not $nv) {
  $parts = $v.version.Split(".")
  $parts[-1] = [string]([int]$parts[-1] + 1)
  $nv = $parts -join "."
}
Write-Host "Список изменений (пустая строка = конец ввода):"
$changes = @()
while ($true) {
  $line = Read-Host "  -"
  if (-not $line) { break }
  $changes += $line
}
if ($changes.Count -eq 0) { $changes = @("Исправления и мелкие улучшения") }

$v.version = $nv; $v.date = (Get-Date -Format "yyyy-MM-dd"); $v.changes = $changes
[System.IO.File]::WriteAllText($vPath, ($v | ConvertTo-Json -Depth 3), $enc)

# stamp версий подключённых файлов (AssetStamp)
$html = [System.IO.File]::ReadAllText("$PWD\index.html")
$html = [regex]::Replace($html, 'src="(?!https?:)[^"?]+\.js(?:\?v=[^"]*)?"', { param($m) $m.Value -replace '\.js.*"', ".js?v=$nv`"" })
$html = [regex]::Replace($html, 'href="(?!https?:)[^"?]+\.css(?:\?v=[^"]*)?"', { param($m) $m.Value -replace '\.css.*"', ".css?v=$nv`"" })
[System.IO.File]::WriteAllText("$PWD\index.html", $html, $enc)
Write-Host "index.html: ссылки на css/js получили версию $nv" -ForegroundColor Green

git add -A
git commit -m "Release $nv : $($changes -join '; ')"
git push
Write-Host ""
Write-Host "Обновление $nv выпущено. Сайт покажет баннер при следующем открытии (до 10 минут на кэш Pages)." -ForegroundColor Green