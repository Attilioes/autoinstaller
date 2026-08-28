$dirs = @("$env:ProgramFiles\NAPS2", "${env:ProgramFiles(x86)}\NAPS2", "$env:LocalAppData\NAPS2", "$env:LocalAppData\Programs\NAPS2", "$env:ProgramW6432\NAPS2")
$exe = $dirs | Where-Object { Test-Path $_ } | ForEach-Object { Get-ChildItem -Path $_ -Filter 'NAPS2.exe' -Recurse -ErrorAction SilentlyContinue } | Select-Object -First 1
if ($exe) { Write-Host $exe.FullName } else { Write-Host "Not found" }
