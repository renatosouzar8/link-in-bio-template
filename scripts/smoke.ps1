# Smoke test da landing + painel admin.
#
#   pwsh -File scripts/smoke.ps1
#
# Sobe o dev server numa porta livre com credenciais descartáveis (nada é gravado
# em disco), roda as verificações e derruba o servidor no fim.
# Sai com código 1 se qualquer checagem falhar — serve para CI.

$ErrorActionPreference = 'Stop'

$Port     = 3199
$BaseUrl  = "http://localhost:$Port"
$Password = 'smoke-test-descartavel'
$Root     = Split-Path -Parent $PSScriptRoot
$DataFile = Join-Path $Root '.data\config.json'

$script:Failures = 0

function Test-Check {
    param([string]$Name, [bool]$Condition, [string]$Detail = '')
    if ($Condition) {
        Write-Host "  [ok]    $Name" -ForegroundColor Green
    } else {
        Write-Host "  [FALHA] $Name $Detail" -ForegroundColor Red
        $script:Failures++
    }
}

# ---------------------------------------------------------------- setup

# Config adulterada de propósito: href malicioso, campo de rodapé ausente,
# botão ativado só pela presença da URL.
$backup = $null
if (Test-Path $DataFile) { $backup = Get-Content $DataFile -Raw }

New-Item -ItemType Directory -Force (Split-Path $DataFile) | Out-Null

# WriteAllText com UTF8Encoding($false): sem BOM. `Set-Content -Encoding utf8`
# no PowerShell 5.1 grava COM BOM, e aí JSON.parse falha do outro lado.
$fixture = @'
{
  "name": "SMOKE TEST",
  "cards": [
    { "id": "c1", "title": "BOTAO ATIVO", "highlight": "ATIVO",
      "href": "https://exemplo.com/ativo", "icon": "store" },
    { "id": "c2", "title": "BOTAO OCULTO", "highlight": "",
      "href": "", "icon": "store" },
    { "id": "c3", "title": "MALICIOSO", "highlight": "",
      "href": "javascript:alert(1)", "icon": "store" }
  ]
}
'@
[System.IO.File]::WriteAllText($DataFile, $fixture, (New-Object System.Text.UTF8Encoding $false))

Write-Host "`nSubindo dev server na porta $Port..." -ForegroundColor Cyan

$env:ADMIN_PASSWORD       = $Password
$env:ADMIN_SESSION_SECRET = '0123456789abcdef0123456789abcdef'
$env:BLOB_READ_WRITE_TOKEN = ''   # força o fallback em disco

$server = Start-Job -ScriptBlock {
    param($root, $port, $pass)
    Set-Location $root
    $env:ADMIN_PASSWORD        = $pass
    $env:ADMIN_SESSION_SECRET  = '0123456789abcdef0123456789abcdef'
    npx next dev -p $port
} -ArgumentList $Root, $Port, $Password

try {
    # Espera o servidor responder (até ~60s).
    $ready = $false
    foreach ($i in 1..40) {
        try {
            Invoke-WebRequest "$BaseUrl/" -UseBasicParsing -TimeoutSec 3 | Out-Null
            $ready = $true
            break
        } catch { Start-Sleep -Milliseconds 1500 }
    }

    if (-not $ready) {
        Write-Host "`nServidor não subiu a tempo." -ForegroundColor Red
        exit 1
    }

    Write-Host "`nLanding pública" -ForegroundColor Cyan
    # $home é variável reservada do PowerShell — não pode ser reatribuída.
    $landing = Invoke-WebRequest "$BaseUrl/" -UseBasicParsing
    Test-Check 'home responde 200' ($landing.StatusCode -eq 200)
    Test-Check 'lê a config do store' ($landing.Content -match 'SMOKE TEST')
    Test-Check 'botão com URL aparece' ($landing.Content -match 'exemplo\.com/ativo')
    Test-Check 'botão sem URL fica oculto' ($landing.Content -notmatch 'BOTAO OCULTO')
    Test-Check 'href javascript: é descartado' ($landing.Content -notmatch 'javascript:alert')
    # A fixture omite `footer` de propósito. Se o fallback funcionar, o Footer
    # renderiza com o valor do DEFAULT_CONFIG; se falhar, ele devolve null e não
    # existe <footer> no HTML. Asserção estrutural — o TEXTO do rodapé é pele e
    # muda a cada cliente, então não serve de âncora.
    Test-Check 'campo ausente cai no default' ($landing.Content -match '<footer')

    Write-Host "`nAutenticação do painel" -ForegroundColor Cyan
    $ErrorActionPreference = 'SilentlyContinue'

    $noCookie = Invoke-WebRequest "$BaseUrl/admin" -UseBasicParsing -MaximumRedirection 0
    Test-Check '/admin sem sessão redireciona' ($noCookie.StatusCode -eq 307)

    $wrong = $null
    try {
        Invoke-WebRequest "$BaseUrl/api/admin/login" -Method POST `
            -ContentType 'application/json' -Body '{"password":"errada"}' -UseBasicParsing
    } catch { $wrong = $_.Exception.Response.StatusCode.value__ }
    Test-Check 'senha errada devolve 401' ($wrong -eq 401) "(veio $wrong)"

    $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $login = Invoke-WebRequest "$BaseUrl/api/admin/login" -Method POST `
        -ContentType 'application/json' -Body "{`"password`":`"$Password`"}" `
        -WebSession $session -UseBasicParsing
    Test-Check 'senha correta devolve 200' ($login.StatusCode -eq 200)

    $panel = Invoke-WebRequest "$BaseUrl/admin" -WebSession $session -UseBasicParsing
    Test-Check 'painel renderiza com sessão' ($panel.Content -match 'SALVAR E PUBLICAR')
    Test-Check 'preview ao vivo presente' ($panel.Content -match 'Preview ao vivo')

    $ErrorActionPreference = 'Stop'
}
finally {
    Stop-Job $server -ErrorAction SilentlyContinue
    Remove-Job $server -Force -ErrorAction SilentlyContinue
    Get-Process node -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -like "*node*" } | Stop-Process -Force -ErrorAction SilentlyContinue

    if ($null -ne $backup) {
        [System.IO.File]::WriteAllText($DataFile, $backup, (New-Object System.Text.UTF8Encoding $false))
    } elseif (Test-Path $DataFile) {
        Remove-Item $DataFile -Force
    }
}

if ($script:Failures -gt 0) {
    Write-Host "`n$($script:Failures) checagem(ns) falharam.`n" -ForegroundColor Red
    exit 1
}

Write-Host "`nTudo verde.`n" -ForegroundColor Green
