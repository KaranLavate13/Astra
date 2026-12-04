$ErrorActionPreference = "SilentlyContinue"
$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 8080

# Only start if port 8080 is not already listening
$AlreadyListening = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if (-not $AlreadyListening) {
  Start-Process -FilePath "python" `
    -ArgumentList "-m http.server $Port --bind 0.0.0.0" `
    -WorkingDirectory $AppDir `
    -WindowStyle Hidden
}
