@echo off
echo ==============================================
echo   Starting VertexAI Microservices
echo ==============================================

start "Gateway (8000)" cmd /k "cd /d %~dp0gateway && npm run dev"
start "Auth Service (8001)" cmd /k "cd /d %~dp0services\auth && npm run dev"
start "Project Service (8002)" cmd /k "cd /d %~dp0services\project && npm run dev"
start "File Service (8008)" cmd /k "cd /d %~dp0services\file && npm run dev"
start "AI Service (8007)" cmd /k "cd /d %~dp0services\ai && npm run dev"
start "Terminal Service (8009)" cmd /k "cd /d %~dp0services\terminal && npm run dev"
start "Payment Service (8006)" cmd /k "cd /d %~dp0services\payment && npm run dev"

echo All core services launched in background windows!
