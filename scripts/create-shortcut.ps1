$ErrorActionPreference = 'Stop'
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Tudo.lnk')
$Shortcut.TargetPath = Join-Path $PSScriptRoot '..\src-tauri\target\release\tudo.exe'
$Shortcut.WorkingDirectory = Join-Path $PSScriptRoot '..\src-tauri\target\release'
$Shortcut.Description = 'Tudo — 轻甜桌面待办便签'
$Shortcut.Save()
Write-Host 'Shortcut created on Desktop: Tudo.lnk'
