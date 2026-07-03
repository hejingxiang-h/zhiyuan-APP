@echo off
chcp 65001 >nul
title 智愿APP - 关闭服务

echo.
echo ╔══════════════════════════════════╗
echo ║   正在关闭智愿APP前端服务...   ║
echo ╚══════════════════════════════════╝
echo.

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo 找到端口 5173 进程 PID: %%a
    taskkill /PID %%a /F >nul 2>&1
    echo 服务已关闭 ✓
    goto :done
)

echo 没有找到运行中的服务（端口 5173 未被占用）
:done
echo.
pause
