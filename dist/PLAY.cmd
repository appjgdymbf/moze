@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 未找到 Node.js。请先安装 Node.js（nodejs.org），再双击本文件。
  pause
  exit /b 1
)
echo 墨泽 MOZE — 正在启动本地服务器并打开浏览器…
node server.cjs --open
pause