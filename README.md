# Event Management & Booking Pembiayaan Travel Haji/Umroh

Aplikasi web fullstack untuk manajemen event dan booking pembiayaan travel Haji/Umroh.

## Arsitektur

- **Backend**: Java 17 + Spring Boot (Port 8080)
- **Frontend**: Next.js + Tailwind CSS (Port 3000)
- **Database**: PostgreSQL 16 (Port 5432)
- **Cache**: Redis 7 (Port 6379)
- **Tunnel**: Cloudflare Tunnel (cloudflared.exe) untuk expose backend

## Quick Start (Windows)

### 1. Install Prerequisites

- **Java 17**: https://adoptium.net/temurin/releases/?version=17
- **Maven**: https://maven.apache.org/download.cgi
- **Node.js 18+**: https://nodejs.org/
- **Docker Desktop**: https://www.docker.com/products/docker-desktop/ (untuk PostgreSQL & Redis)
- **cloudflared**: https://github.com/cloudflare/cloudflared/releases/latest (pilih `cloudflared-windows-amd64.exe`)

### 2. Jalankan Backend

```
start-all.bat
```

Atau manual:
```
# Jalankan PostgreSQL & Redis via Docker
docker compose up -d

# Build & jalankan backend
cd backend
mvn clean package -DskipTests
java -jar target/*.jar
```

Backend: http://localhost:8080

### 3. Jalankan Frontend

```
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

### 4. Cloudflare Tunnel (untuk expose ke internet)

Download `cloudflared-windows-amd64.exe` ke folder `event/`, lalu:

```
# Quick tunnel (tanpa akun Cloudflare)
cloudflared-windows-amd64.exe tunnel --url http://localhost:8080

# Atau jalankan script:
start-tunnel.bat
```

Tunnel akan memberikan URL publik seperti `https://xxx-xxx.trycloudflare.com`

## Script Batch

| File | Fungsi |
|------|--------|
| `start-all.bat` | Jalankan Docker + Backend sekaligus |
| `start-backend.bat` | Build & jalankan backend saja |
| `start-tunnel.bat` | Jalankan Cloudflare Tunnel |

## Cloudflare Tunnel Setup

### Quick Tunnel (tanpa akun)
```bash
cloudflared-windows-amd64.exe tunnel --url http://localhost:8080
```
URL publik akan muncul di terminal. Gunakan URL ini untuk `NEXT_PUBLIC_API_BASE_URL` di Vercel.

### Permanent Tunnel (butuh akun Cloudflare)
1. Buka https://one.dash.cloudflare.com/
2. Buat Tunnel baru
3. Copy Tunnel Token
4. Jalankan:
```bash
cloudflared-windows-amd64.exe tunnel run --token YOUR_TOKEN
```

## Deploy Frontend ke Vercel

1. Push repo ke GitHub
2. Import repo di Vercel Dashboard
3. Set Environment Variable:
   - `NEXT_PUBLIC_API_BASE_URL` = URL Cloudflare Tunnel (contoh: `https://xxx.trycloudflare.com`)
4. Deploy

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/events` | Buat event baru |
| GET | `/api/events` | List semua event |
| POST | `/api/events/{id}/blast` | Blast notifikasi geotargeting |
| GET | `/api/customers` | List semua customer |
| POST | `/api/bookings` | Buat booking |
| GET | `/api/bookings` | List semua booking |
| PUT | `/api/bookings/{id}/status` | Update status booking |
| POST | `/api/qr/generate` | Generate QR token HMAC |
| POST | `/api/qr/scan` | Scan QR via Redis |
| GET | `/api/invitations?customerId=X` | Undangan customer |
| PUT | `/api/invitations/{id}/respond` | Accept/Cancel/Hold undangan |
| GET | `/api/notifications/{customerId}` | Notifikasi customer |
| PUT | `/api/notifications/{id}/read` | Tandai sudah dibaca |

## Tech Stack

### Backend
- Java 17 + Spring Boot 3.2
- Spring Data JPA + PostgreSQL
- Spring Data Redis
- Spring Security
- Flyway Migration
- Lombok

### Frontend
- Next.js 14 (App Router)
- Tailwind CSS
- Lucide React
- QRCode.react

### Infrastructure
- PostgreSQL 16 (Docker)
- Redis 7 (Docker)
- Cloudflare Tunnel (cloudflared.exe)
