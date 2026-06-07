# TaskFlow — Todo App

Aplikasi manajemen tugas berbasis web dengan tampilan dark dashboard modern, dibangun menggunakan Next.js dan Express.js.

![TaskFlow](https://img.shields.io/badge/Status-Active-brightgreen) ![Next.js](https://img.shields.io/badge/Next.js-14-black) ![Express](https://img.shields.io/badge/Express-4-lightgrey) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-blue)

---

## Fitur

- **Autentikasi** — Register dan login dengan JWT
- **Manajemen Tugas** — Tambah, edit, hapus, dan tandai tugas selesai
- **Label** — Buat label berwarna untuk mengkategorikan tugas
- **Filter** — Filter tugas berdasarkan status (semua, aktif, selesai) dan label
- **Progress Bar** — Visualisasi persentase tugas yang sudah selesai
- **Dark Mode** — Tampilan dark dashboard admin yang modern
- **Motivational Quote** — Quote motivasi yang berganti setiap sesi

---

## Tech Stack

### Frontend
- [Next.js 14](https://nextjs.org/) — React framework
- Axios — HTTP client

### Backend
- [Express.js](https://expressjs.com/) — Node.js web framework
- [PostgreSQL](https://www.postgresql.org/) via [Neon](https://neon.tech/) — Database
- bcryptjs — Password hashing
- JSON Web Token (JWT) — Autentikasi

---

## Struktur Project

```
todo.app/
├── backend/
│   ├── src/
│   │   ├── db.js        # Konfigurasi database & inisialisasi tabel
│   │   └── index.js     # Express server & API routes
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   └── app/
    │       ├── login/
    │       │   └── page.js
    │       ├── todos/
    │       │   └── page.js
    │       └── layout.js
    ├── .env.local
    └── package.json
```

---

## Instalasi & Menjalankan Lokal

### 1. Clone repository

```bash
git clone https://github.com/Itinnggg/todos-app.git
cd todos-app
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Buat file `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host/database?sslmode=require
JWT_SECRET=rahasia_bebas
JWT_EXPIRES_IN=7d
```

Jalankan backend:

```bash
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend
npm install
```

Buat file `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Jalankan frontend:

```bash
npm run dev
```

### 4. Buka di browser

```
http://localhost:3000
```

---

## API Endpoints

### Auth
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/register` | Daftar akun baru |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Data user saat ini |

### Todos
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/todos` | Ambil semua tugas |
| POST | `/api/todos` | Tambah tugas baru |
| PUT | `/api/todos/:id` | Update tugas |
| DELETE | `/api/todos/:id` | Hapus tugas |
| DELETE | `/api/todos` | Hapus semua tugas selesai |

### Labels
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/labels` | Ambil semua label |
| POST | `/api/labels` | Buat label baru |
| DELETE | `/api/labels/:id` | Hapus label |

---

## Environment Variables

### Backend `.env`
| Variable | Deskripsi |
|----------|-----------|
| `PORT` | Port server (default: 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key untuk JWT |
| `JWT_EXPIRES_IN` | Masa berlaku token (contoh: `7d`) |

### Frontend `.env.local`
| Variable | Deskripsi |
|----------|-----------|
| `NEXT_PUBLIC_API_URL` | URL backend API |

---

## Developer

**ItinnngGates** — [@Itinnggg](https://github.com/Itinnggg)
