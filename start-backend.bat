@echo off
echo ==========================================
echo   Hajj Travel - Start Backend (Local)
echo ==========================================
echo.

java -version 2>&1 | findstr /i "version" >nul
if %errorlevel% neq 0 (
    echo [ERROR] Java 17 belum terinstall!
    echo Download dari: https://adoptium.net/temurin/releases/?version=17
    pause
    exit /b 1
)

mvn -version 2>&1 | findstr /i "apache" >nul
if %errorlevel% neq 0 (
    echo [ERROR] Maven belum terinstall!
    echo Download dari: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

echo [1/2] Building backend...
cd /d "%~dp0backend"
call mvn clean package -DskipTests -q
if %errorlevel% neq 0 (
    echo [ERROR] Build gagal!
    pause
    exit /b 1
)

echo [2/2] Running Spring Boot...
echo Backend akan berjalan di: http://localhost:8080
echo Tekan Ctrl+C untuk stop.
echo.
set SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/hajj_travel
set SPRING_DATASOURCE_USERNAME=hajj_user
set SPRING_DATASOURCE_PASSWORD=hajj_secret123
set SPRING_DATA_REDIS_HOST=localhost
set SPRING_DATA_REDIS_PORT=6379
set QR_SECRET=hajj_travel_super_secret_2024
set FRONTEND_URL=http://localhost:3000,https://*.vercel.app
set TZ=Asia/Jakarta

java --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED -jar target\event-management-1.0.0.jar
