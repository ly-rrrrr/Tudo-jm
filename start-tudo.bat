@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "D:\Windows Kits\10\bin\10.0.22000.0\x64" (
  set "PATH=D:\Windows Kits\10\bin\10.0.22000.0\x64;%PATH%"
)
echo [Tudo] 正在启动轻甜桌面悬浮小窗...
call npm.cmd run tauri:dev
pause
