$ErrorActionPreference = 'Stop'
$prototypeHtml = Join-Path $PSScriptRoot '手机端高保真交互原型.html'
$prototypeNode = Get-Command node -ErrorAction SilentlyContinue
if (-not $prototypeNode) {
    Start-Process -FilePath $prototypeHtml
    exit
}
$prototypePort = if ($env:PROTOTYPE_PORT) { [int]$env:PROTOTYPE_PORT } else { 8891 }
$prototypeBase = 'http://127.0.0.1:' + $prototypePort
$prototypeReady = $false
try { $prototypeReady = (Invoke-WebRequest -Uri ($prototypeBase + '/__prototype_health') -TimeoutSec 2 -UseBasicParsing).Content -eq 'js-tcm-web-prototype' } catch { }
if (-not $prototypeReady) {
    Start-Process -FilePath $prototypeNode.Source -ArgumentList @(('"' + (Join-Path $PSScriptRoot 'preview-server.cjs') + '"')) -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
    for ($prototypeAttempt = 0; $prototypeAttempt -lt 20; $prototypeAttempt++) {
        try { $prototypeReady = (Invoke-WebRequest -Uri ($prototypeBase + '/__prototype_health') -TimeoutSec 1 -UseBasicParsing).Content -eq 'js-tcm-web-prototype' } catch { }
        if ($prototypeReady) { break }
        Start-Sleep -Milliseconds 200
    }
}
if (-not $prototypeReady) { throw ('原型服务未启动，请检查端口 ' + $prototypePort + ' 是否已被占用，或直接打开 HTML。') }
Start-Process -FilePath ($prototypeBase + '/#/mobile/09')
