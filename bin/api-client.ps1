# Abre Posting con la coleccion api/ del proyecto actual.
$collection = Join-Path (Get-Location).Path 'api'

if (-not (Test-Path -LiteralPath $collection -PathType Container)) {
    $answer = (Read-Host "`n  Este proyecto no tiene carpeta api. Crearla? (s/N)").Trim()
    if ($answer -ne 's') {
        Write-Host '  Cancelado: no se ha creado nada.'
        exit 0
    }
    New-Item -ItemType Directory -Path $collection | Out-Null
    # .env guarda los secretos de la coleccion.
    Set-Content -LiteralPath (Join-Path $collection '.gitignore') -Value '.env' -Encoding ascii
}

# Orden de carga: base.env, el entorno elegido y .env. El ultimo gana.
$files = @()
$base = Join-Path $collection 'base.env'
if (Test-Path -LiteralPath $base) { $files += $base }

$environments = @(Get-ChildItem -LiteralPath $collection -File -Force |
    Where-Object { $_.Extension -eq '.env' -and $_.Name -notin '.env', 'base.env' } | Sort-Object Name)
if ($environments.Count -eq 1) {
    $files += $environments[0].FullName
} elseif ($environments.Count -gt 1) {
    Write-Host ''
    for ($i = 0; $i -lt $environments.Count; $i++) { Write-Host "  $($i + 1)  $($environments[$i].BaseName)" }
    $number = 0
    $valid = [int]::TryParse((Read-Host "`n  Entorno (Enter = 1)"), [ref]$number)
    if (-not $valid -or $number -lt 1 -or $number -gt $environments.Count) { $number = 1 }
    $files += $environments[$number - 1].FullName
}

$secrets = Join-Path $collection '.env'
if (Test-Path -LiteralPath $secrets) { $files += $secrets }

# Ajustes para un panel estrecho; config.yaml de Posting tiene prioridad.
if (-not $env:POSTING_LAYOUT) { $env:POSTING_LAYOUT = 'vertical' }
if (-not $env:POSTING_SPACING) { $env:POSTING_SPACING = 'compact' }
if (-not $env:POSTING_HEADING__VISIBLE) { $env:POSTING_HEADING__VISIBLE = 'false' }

if (-not $env:POSTING_THEME -and -not $env:POSTING_THEME_DIRECTORY) {
    $env:POSTING_THEME = 'zed-dark'
    $env:POSTING_THEME_DIRECTORY = Join-Path (Split-Path $PSScriptRoot) 'themes'
}

$arguments = @('--collection', $collection)
foreach ($file in $files) { $arguments += '--env', $file }
& posting @arguments
exit $LASTEXITCODE
