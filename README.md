# 🎓 CollegeRAG_AI — Grounded Campus Knowledge Assistant

> **A production-ready RAG (Retrieval-Augmented Generation) chatbot for colleges.** Upload official PDFs, regulations, and notices — students ask questions in natural language and receive verifiable, source-cited answers with zero hallucinations.

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)](https://nodejs.org)
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black?logo=next.js)](https://nextjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-In--Memory%20Fallback-brightgreen?logo=mongodb)](https://mongodb.com)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Local%20Fallback-orange)](https://trychroma.com)

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Quick Start](#quick-start)
4. [Step-by-Step Local Setup](#step-by-step-local-setup)
5. [Environment Variables](#environment-variables)
6. [Seed Demo Data](#seed-demo-data)
7. [Default Test Accounts](#default-test-accounts)
8. [API Endpoints](#api-endpoints)
9. [Project Structure](#project-structure)
10. [AI Provider Configuration](#ai-provider-configuration)
11. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
+----------------------------------------------------------+
|               Next.js Frontend (port 3000)               |
|  Landing > Login/Register > Student Dashboard >          |
|  Chat (SSE streaming) > Admin Docs/Collections           |
+----------------------------+-----------------------------+
                             | REST + SSE
+----------------------------v-----------------------------+
|             Express API Server (port 5000)               |
|  Auth > Document Ingestion > RAG Pipeline                |
|  +---------------------------------------------------+  |
|  |                 RAG Pipeline                      |  |
|  |  Query > Embed > ChromaDB Search > Rank >         |  |
|  |  Context Build > Prompt > LLM > Validate         |  |
|  +---------------------------------------------------+  |
+----------------------------+-----------------------------+
                             |
            +----------------+------------------+
            |                                   |
+-----------v-----------+   +-------------------v------+
| MongoDB               |   | ChromaDB / Local          |
| (or in-memory)        |   | Vector Store (JSON)       |
+-----------------------+   +--------------------------+
```

**Key Design Decisions:**
- **Zero-dependency mode**: If MongoDB is not running, `mongodb-memory-server` auto-boots. If ChromaDB is not running, vectors persist to `server/data/vector_store.json`.
- **AI failover chain**: OpenRouter -> Google Gemini -> Deterministic Grounded Fallback (no API key needed).
- **Anti-hallucination**: Grounding validator rejects answers when no chunks pass the relevance threshold.

---

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| **Node.js** | v18+ (v20 recommended) | https://nodejs.org |
| **npm** | v9+ | Included with Node.js |
| **MongoDB** | Optional | App auto-starts in-memory DB if not running |
| **ChromaDB** | Optional | App falls back to local JSON vector store |

> No admin privileges required. MongoDB and ChromaDB are both optional.

---

## Quick Start

Get up and running in under 5 minutes:

```powershell
# 1. Install all dependencies from project root
cd "c:\Users\Sahil\OneDrive\Desktop\Project Folder"
npm run install:all

# 2. Copy the default environment file
Copy-Item server\.env.example server\.env

# 3. Seed demo data (3 sample docs + 2 accounts)
npm run seed

# 4. Start backend + frontend simultaneously
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Step-by-Step Local Setup

### Step 1 — Install Node.js

Download and install **Node.js v20 LTS** from https://nodejs.org/en/download

Verify:
```powershell
node --version   # v20.x.x
npm --version    # 10.x.x
```

### Step 2 — Navigate to Project Root

```powershell
cd "c:\Users\Sahil\OneDrive\Desktop\Project Folder"
```

### Step 3 — Install All Dependencies

```powershell
npm run install:all
```

This installs backend (`express`, `mongoose`, `pdf-parse`, `chromadb`, etc.) and frontend (`next`, `react`, `tailwindcss`, `zustand`, etc.) dependencies.

**Or install manually in two steps:**

```powershell
# Backend
cd server
npm install --legacy-peer-deps

# Frontend  
cd ..\client
npm install --legacy-peer-deps
```

### Step 4 — Configure Environment Variables

```powershell
# From project root:
Copy-Item server\.env.example server\.env
```

The default `.env` works out-of-the-box with no API keys. See [Environment Variables](#environment-variables) for optional AI provider setup.

### Step 5 — Seed Demo Data

```powershell
# From project root:
npm run seed
```

Expected output:
```
Connected to: MongoDB In-Memory Server
Generating college sample documents...
  Academic_Regulations.pdf generated (3 pages)
  Hostel_Rules.txt generated
  Fee_Structure.md generated
  Ingested: Academic Regulations 2025-26 (12 chunks)
  Ingested: Student Hostel & Mess Guidelines (8 chunks)
  Ingested: Tuition Fee Structure 2025-26 (9 chunks)
  Admin user created: admin@college.edu
  Student user created: student@college.edu
Database seeded successfully!
```

### Step 6 — Start the Application

**Option A: Start both simultaneously (recommended)**

```powershell
# From project root:
npm run dev
```

**Option B: Start separately in two terminals**

```powershell
# Terminal 1 - Backend
cd server
npm run dev
# Server running on http://localhost:5000

# Terminal 2 - Frontend
cd client
npm run dev
# Client running on http://localhost:3000
```

### Step 7 — Open in Browser

Navigate to **http://localhost:3000** and sign in using a [test account](#default-test-accounts).

---

## Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | API server port |
| `NODE_ENV` | `development` | `development` or `production` |
| `CLIENT_URL` | `http://localhost:3000` | Frontend URL for CORS |
| `JWT_SECRET` | `collegerag_jwt_...` | Change this in production |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `MONGODB_URI` | `mongodb://localhost:27017/collegerag_ai` | Auto-falls back to in-memory if unavailable |
| `CHROMA_URL` | `http://localhost:8000` | Auto-falls back to local JSON if unavailable |
| `OPENROUTER_API_KEY` | *(empty)* | Optional — https://openrouter.ai |
| `OPENROUTER_MODEL` | `google/gemini-2.0-flash-001` | LLM model via OpenRouter |
| `GEMINI_API_KEY` | *(empty)* | Optional — https://aistudio.google.com |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Google Gemini model |
| `EMBEDDING_PROVIDER` | `auto` | `auto`, `gemini`, or `local` |
| `CHUNK_SIZE` | `800` | Characters per document chunk |
| `CHUNK_OVERLAP` | `150` | Character overlap between chunks |
| `TOP_K` | `5` | Chunks retrieved per query |
| `RELEVANCE_THRESHOLD` | `0.35` | Minimum cosine similarity score |
| `MAX_FILE_SIZE_MB` | `20` | Upload size limit |

### Client (`client/.env.local`)

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Backend API base URL |

---

## Seed Demo Data

The seed script is idempotent (safe to run multiple times):

```powershell
npm run seed
# or directly:
cd server && node src/scripts/seed.js
```

**What gets created:**

| Item | Details |
|---|---|
| Admin account | `admin@college.edu` / `Admin@123456` |
| Student account | `student@college.edu` / `Student@123456` |
| Sample PDF | Academic Regulations 2025-26 (admissions, CGPA, exams) |
| Sample TXT | Hostel & Mess Rules (room rules, curfew, dining) |
| Sample MD | Fee Structure 2025-26 (tuition, lab fees, payment portal) |

---

## Default Test Accounts

| Role | Email | Password | Access |
|---|---|---|---|
| **Administrator** | `admin@college.edu` | `Admin@123456` | Document upload, collections, analytics, audit logs |
| **Student** | `student@college.edu` | `Student@123456` | Chat assistant, conversation history, collections view |

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `GET` | `/api/auth/me` | Get current user |
| `PUT` | `/api/auth/profile` | Update profile |

### Chat & RAG

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/chat/conversations` | List conversations |
| `POST` | `/api/chat/conversations` | Create conversation |
| `GET` | `/api/chat/conversations/:id/messages` | Get messages |
| `POST` | `/api/rag/query` | RAG query (JSON response) |
| `POST` | `/api/rag/stream` | RAG query (SSE streaming) |
| `POST` | `/api/chat/conversations/:id/feedback` | Submit feedback |

### Document Management (Admin)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/documents` | List documents with filters |
| `POST` | `/api/documents/upload` | Upload and ingest document |
| `GET` | `/api/documents/:id` | Get document metadata |
| `GET` | `/api/documents/:id/chunks` | Get processed chunks |
| `GET` | `/api/documents/:id/logs` | Get processing logs |
| `POST` | `/api/documents/:id/reprocess` | Re-chunk and re-embed |
| `DELETE` | `/api/documents/:id` | Delete document and vectors |

### Collections

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/collections` | List all collections |
| `POST` | `/api/collections` | Create collection (admin) |
| `PUT` | `/api/collections/:id` | Update collection (admin) |
| `DELETE` | `/api/collections/:id` | Delete collection (admin) |

### Admin Analytics

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/dashboard` | System metrics |
| `GET` | `/api/admin/analytics` | RAG quality metrics |
| `GET` | `/api/admin/logs/search` | RAG search audit logs |
| `GET` | `/api/admin/logs/processing` | Document processing logs |
| `GET` | `/api/admin/users` | List all users |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | DB + vector store status |

---

## Project Structure

```
Project Folder/
|-- client/                     # Next.js 14 Frontend
|   |-- src/
|   |   |-- pages/
|   |   |   |-- index.js        # Public landing page
|   |   |   |-- login.js
|   |   |   |-- register.js
|   |   |   |-- dashboard.js    # Student home
|   |   |   |-- chat/
|   |   |   |   |-- index.js    # Chat list
|   |   |   |   +-- [id].js     # Active conversation
|   |   |   |-- documents/
|   |   |   |   |-- index.js    # Admin document manager
|   |   |   |   +-- [id].js     # Document chunks inspector
|   |   |   |-- collections/
|   |   |   |   +-- index.js    # Knowledge collections
|   |   |   |-- admin/
|   |   |   |   +-- index.js    # RAG audit & analytics
|   |   |   +-- settings.js
|   |   |-- components/
|   |   |   |-- AppShell/       # Navbar, Footer, Layout
|   |   |   |-- Chat/           # MessageBubble, ChatInput, ChatWindow
|   |   |   |-- Collections/    # CollectionCard, CollectionForm
|   |   |   |-- Dashboard/      # MetricGrid, RecentConversations
|   |   |   |-- Documents/      # DocumentUploader, DocumentTable
|   |   |   +-- UI/             # Button, Badge, Card, Modal, Skeleton
|   |   |-- services/           # Axios API clients
|   |   |-- store/              # Zustand state (auth, chat, documents)
|   |   +-- styles/globals.css  # Dark glassmorphism design system
|   +-- package.json
|
|-- server/                     # Node.js / Express Backend
|   |-- src/
|   |   |-- ai/                 # OpenRouter, Gemini, Fallback providers
|   |   |-- config/             # DB, vector DB, env config
|   |   |-- controllers/        # Route handlers
|   |   |-- middleware/         # Auth, admin, upload, validation, error
|   |   |-- models/             # Mongoose schemas
|   |   |-- rag/                # 7-stage RAG pipeline
|   |   |   |-- queryProcessor.js
|   |   |   |-- retriever.js
|   |   |   |-- ranker.js
|   |   |   |-- contextBuilder.js
|   |   |   |-- promptBuilder.js
|   |   |   |-- groundingValidator.js
|   |   |   +-- ragPipeline.js
|   |   |-- routes/             # Express routers
|   |   |-- scripts/
|   |   |   |-- generateSampleDoc.js
|   |   |   +-- seed.js
|   |   |-- services/           # Business logic
|   |   |-- vector/             # ChromaDB + local JSON fallback
|   |   +-- server.js           # Express entry point
|   |-- data/                   # Auto-created: vector_store.json, uploads/
|   |-- .env                    # Local config (gitignored)
|   +-- .env.example            # Template
|
|-- package.json                # Root workspace scripts
+-- README.md
```

---

## AI Provider Configuration

The app uses a **3-tier failover chain**:

### Tier 1: OpenRouter (Best Quality)

1. Sign up at https://openrouter.ai
2. Create an API key
3. Set in `server/.env`:
   ```env
   OPENROUTER_API_KEY=sk-or-your-key-here
   OPENROUTER_MODEL=google/gemini-2.0-flash-001
   ```

### Tier 2: Google Gemini

1. Get a free key at https://aistudio.google.com
2. Set in `server/.env`:
   ```env
   GEMINI_API_KEY=AIza-your-key-here
   GEMINI_MODEL=gemini-2.0-flash
   ```
   Also enables Gemini embeddings for higher quality semantic search.

### Tier 3: Built-in Fallback (Zero Config)

No API key required. The system:
- Extracts relevant sentences from retrieved document chunks
- Generates structured answers using only verified text
- Returns a safe "no information found" message when chunks are below threshold

---

## Troubleshooting

**`npm run install:all` fails**
```powershell
cd server && npm install --legacy-peer-deps
cd ..\client && npm install --legacy-peer-deps
```

**MongoDB connection fails on startup**  
Expected — server auto-starts in-memory MongoDB. Data won't persist between restarts. Install MongoDB locally for persistence.

**Documents stuck in PARSING status**  
Supported formats: `.pdf`, `.docx`, `.txt`, `.md`. Files over `MAX_FILE_SIZE_MB` will timeout.

**"Module not found" errors in frontend**
```powershell
cd client
Remove-Item -Recurse -Force .next
npm run dev
```

**Port already in use**
```powershell
netstat -ano | findstr :5000   # Find what uses port 5000
# Or change PORT=5001 in server/.env and update NEXT_PUBLIC_API_URL in client/.env.local
```

**Frontend shows blank page after login**  
Check browser console. If API requests fail, confirm the backend is running at `http://localhost:5000` and `NEXT_PUBLIC_API_URL` in `client/.env.local` matches.

---

*Built as a full-stack RAG knowledge platform for modern campuses.*
