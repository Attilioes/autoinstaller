const str = `powershell -Command "$wshell = New-Object -ComObject WScript.Shell; $path = [Environment]::GetFolderPath('CommonDesktopDirectory') + '\\NAPS2.lnk'; $s = $wshell.CreateShortcut($path); $exe = $env:ProgramFiles + '\\NAPS2\\NAPS2.exe'; if (-not (Test-Path $exe)) { $exe = \${env:ProgramFiles(x86)} + '\\NAPS2\\NAPS2.exe' }; $s.TargetPath = $exe; $s.Save()"`;
console.log(str);
