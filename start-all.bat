@echo off
echo ==========================================
echo   Hajj Travel - Start All Services
echo ==========================================
echo.

echo [1/3] Starting PostgreSQL and Redis via Docker...
docker compose up -d
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Docker tidak jalan! Pastikan Docker Desktop sudah dijalankan.
    pause
    exit /b 1
)

echo.
echo [2/3] Waiting for PostgreSQL and Redis to be ready...
timeout /t 5 /nobreak >nul

echo.
echo [3/3] Building and Starting Backend (Spring Boot)...
cd /d "%~dp0backend"
set SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/hajj_travel
set SPRING_DATASOURCE_USERNAME=hajj_user
set SPRING_DATASOURCE_PASSWORD=hajj_secret123
set SPRING_DATA_REDIS_HOST=localhost
set SPRING_DATA_REDIS_PORT=6379
set QR_SECRET=hajj_travel_super_secret_2024
set FRONTEND_URL=http://localhost:3000,https://*.vercel.app
set TZ=Asia/Jakarta

call mvn clean package -DskipTests -q 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Build gagal!
    pause
    exit /b 1
)

echo.
echo ==========================================
echo   Semua service sudah jalan!
echo   Backend : http://localhost:8080
echo   PgAdmin : localhost:5432
echo   Redis   : localhost:6379
echo ==========================================
echo.
java --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED -jar target\event-management-1.0.0.jar
