@echo off
chcp 65001 >nul
title 智愿APP - 前端开发服务器

cd /d "%~dp0"
echo.
echo ╔══════════════════════════════════╗
echo ║   智愿APP 前端服务启动中...    ║
echo ╚══════════════════════════════════╝
echo.

call npm run dev

pause
