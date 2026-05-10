# 🚀 CodeSight AI — Production-Grade AI SaaS Code Review Platform

> An enterprise-quality, AI-powered code review platform built with Next.js 14, Express TypeScript, PostgreSQL, Redis, and Groq API. Fully Dockerized and resume-level quality.

[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://docker.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Groq](https://img.shields.io/badge/AI-Groq_LLaMA3-F55036?style=flat-square)](https://groq.com)

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔐 **Authentication** | JWT login/register with bcrypt password hashing |
| 📊 **Dashboard** | Animated stats, area charts, pie charts, review history |
| 🗂️ **Repositories** | Add/delete repos, connect GitHub URLs, search |
| 🤖 **AI Code Review** | Upload code → get bugs, security, performance issues instantly via Groq |
| 💬 **Repo Chatbot** | Ask anything about your codebase with conversational memory |
| 🛡️ **Security Scanner** | Detect SQL injection, exposed secrets, insecure auth, OWASP risks |
| 📈 **Analytics** | Quality trend charts, radar, per-repo bar charts |
| 👥 **Team Workspace** | Multi-user workspaces, invite members, role management |
| ⚙️ **Settings** | API key management, notification preferences |
| 🔧 **Admin Panel** | Live user/review monitoring from database |

---

## 🏗️ Architecture

```
ai-code-reviewer/
├── frontend/              # Next.js 14 App Router (TypeScript + Tailwind + Framer Motion)
│   └── src/app/
│       ├── page.tsx       # Landing page
│       ├── login/         # Auth pages
│       ├── register/
│       └── dashboard/     # Protected app pages
│           ├── layout.tsx        # Collapsible sidebar
│           ├── page.tsx          # Dashboard
│           ├── repositories/     # Repo management
│           ├── reviews/          # AI Code Review
│           ├── chat/             # AI Chatbot
│           ├── security/         # Security scanner
│           ├── analytics/        # Charts & metrics
│           ├── team/             # Team workspace
│           ├── admin/            # Admin panel
│           └── settings/         # Account settings
├── backend/               # Express + TypeScript REST API
│   └── src/
│       ├── index.ts       # Entry point (all routes wired)
│       ├── db.ts          # PostgreSQL + Redis clients
│       ├── routes/        # auth, repositories, reviews, chat, admin
│       ├── controllers/   # Business logic
│       ├── services/
│       │   └── ai.service.ts    # Groq API integration
│       └── middleware/
│           └── auth.middleware.ts # JWT verification
├── docker-compose.yml     # 5-container orchestration
├── init.sql               # PostgreSQL schema
├── .env.example           # Environment variable template
└── README.md
```

---

## 🐳 Quick Start (Docker)

### 1. Clone & Configure

```bash
git clone <your-repo-url> && cd ai-code-reviewer
cp .env.example .env
```

Edit `.env` and add your **Groq API Key** (free at [console.groq.com](https://console.groq.com)):

```env
GROQ_API_KEY=gsk_your_key_here
JWT_SECRET=any_random_secret_string
```

### 2. Start Everything

```bash
docker compose up --build
```

That's it! All 5 containers start automatically.

### 3. Access the App

| Service | URL | Credentials |
|---------|-----|------------|
| 🌐 Frontend | http://localhost:3000 | — |
| ⚙️ Backend API | http://localhost:5000/api | — |
| 🗄️ pgAdmin | http://localhost:5050 | admin@admin.com / admin |
| 🐘 PostgreSQL | localhost:5432 | postgres / postgres |
| 🔴 Redis | localhost:6379 | — |

---

## 🔑 Getting a Free Groq API Key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Create an API key
4. Add it to your `.env` file as `GROQ_API_KEY`

Groq is free tier with **thousands of tokens/day** using LLaMA3-70B — perfect for development and demos.

---

## 🛠️ Local Development (without Docker)

### Backend

```bash
cd backend
npm install
# Create .env with LOCAL database URLs:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_code_reviewer
# REDIS_URL=redis://localhost:6379
npm run dev
```

### Frontend

```bash
cd frontend
npm install
# Create .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login → JWT token | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| GET | `/api/repositories` | List user repos | ✅ |
| POST | `/api/repositories` | Create repository | ✅ |
| DELETE | `/api/repositories/:id` | Delete repository | ✅ |
| GET | `/api/reviews` | List AI reviews | ✅ |
| POST | `/api/reviews` | Run AI code review | ✅ |
| GET | `/api/reviews/:id` | Get review by ID | ✅ |
| POST | `/api/chat` | Chat with AI about codebase | ✅ |
| GET | `/api/admin/stats` | Admin dashboard data | ✅ |
| GET | `/api/health` | Health check | ❌ |

---

## 🤖 AI Review Request Example

```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "auth.ts",
    "code": "function login(user) { const q = `SELECT * FROM users WHERE email = ${user.email}`; }"
  }'
```

**Example Response:**

```json
{
  "reviewId": "uuid",
  "report": {
    "overallScore": 32,
    "summary": "Critical SQL injection vulnerability detected...",
    "issues": [
      {
        "severity": "critical",
        "category": "security",
        "title": "SQL Injection via template literal",
        "description": "User input interpolated directly into SQL query",
        "suggestion": "Use parameterized queries: pool.query('SELECT * FROM users WHERE email = $1', [user.email])",
        "fixedCode": "const q = await pool.query('SELECT * FROM users WHERE email = $1', [user.email]);"
      }
    ],
    "metrics": { "maintainability": 40, "security": 10, "performance": 70, "readability": 60 }
  }
}
```

---

## 🗄️ Database Schema

The `init.sql` automatically creates:

- **User** — Authentication, roles
- **Workspace** — Team containers
- **WorkspaceMember** — User-workspace relationships with roles
- **Repository** — Code repos (GitHub or manual)
- **CodeReview** — AI review results + JSONB report
- **ChatSession** + **ChatMessage** — Persistent chat history

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd frontend
vercel --prod
# Set env: NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
```

### Backend → Railway

1. Connect GitHub repo to [Railway](https://railway.app)
2. Set root directory to `backend`
3. Add environment variables from `.env`
4. Railway auto-deploys on push

### Database → Neon PostgreSQL

```bash
# Replace DATABASE_URL with your Neon connection string
DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
```

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| Landing | Hero with animated code preview |
| Dashboard | Stats, area chart, pie chart, reviews table |
| AI Review | Code editor, issue cards, score rings |
| Chatbot | Conversational AI with message history |
| Security | Risk score gauge + vulnerability list |
| Analytics | Area, radar, and horizontal bar charts |
| Admin | Live database metrics |

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Framer Motion |
| Charts | Recharts |
| Backend | Node.js, Express, TypeScript |
| AI | Groq API (LLaMA3-70B-8192) |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Auth | JWT + bcrypt |
| Infra | Docker + Docker Compose |

---

## 📄 License

MIT — Free to use, modify, and deploy.

---

*Built as a production-grade AI SaaS platform — resume-level quality.*
