# SIMBK (Sistem Informasi Manajemen Bimbingan Konseling)

Aplikasi full-stack SIMBK dengan backend GraphQL (Node.js, Express, Apollo Server, MySQL, Sequelize) dan frontend SPA (Vite, TypeScript, Tailwind CSS v4).

## Prasyarat
- Node.js (LTS)
- MySQL / Laragon (engine InnoDB, charset `utf8mb4`)

## Cara Menjalankan
1. **Backend** (`http://localhost:4000/graphql`)
   - Buat `backend/.env` sesuai konfigurasi MySQL.
   - `cd backend`
   - `npm install`
   - `npm run dev` (atau `node src/server.js`)

2. **Frontend** (`http://localhost:5173`)
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Fitur yang Sudah Terhubung
- Data master / Lookups (`roles`, `genders`, `statuses`)
- CRUD dasar `students` dan `cases` (termasuk tombol hapus)
- Autentikasi (Login/Logout) dan pengiriman header `Authorization: Bearer <token>`