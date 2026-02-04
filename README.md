# 🤖 Jarvis AI Assistant

> Enterprise-grade AI assistant powered by Google's Gemini 2.5 Flash with Retrieval-Augmented Generation (RAG), built with Next.js, NestJS, and production-ready architecture.

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.1-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1-red.svg)](https://nestjs.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue.svg)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## ✨ Features

- 🧠 **Advanced AI**: Powered by Google Gemini 2.5 Flash Experimental model
- 🔍 **RAG Pipeline**: Semantic search with Pinecone vector database and text-embedding-004
- ⚡ **Real-time Streaming**: Server-Sent Events (SSE) for instant AI responses
- 🔒 **Secure Authentication**: JWT-based auth with bcrypt password hashing
- 🎨 **Premium UI**: 4 stunning themes (Light, Dark, AMOLED, Glass) with Tailwind v4
- 📦 **Monorepo**: pnpm workspace + Turborepo for optimal builds
- 🐳 **Docker Ready**: Complete containerization with PostgreSQL & Redis
- 🧪 **Comprehensive Tests**: Unit tests, E2E tests with Jest & Supertest
- 📊 **Production Logging**: Structured logging with Pino
- 🛡️ **Enterprise Security**: Helmet, CORS, rate limiting, input validation

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js 16)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Auth Pages   │  │ Chat UI      │  │ Theme System │     │
│  │ (Login/Reg)  │  │ (Streaming)  │  │ (4 Themes)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                  │                   │            │
│         └─────────── API Client ───────────────┘            │
│                     (Zustand Store)                         │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/SSE
┌────────────────────────▼────────────────────────────────────┐
│                    Backend (NestJS 11)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Auth Module  │  │ Chat Module  │  │ RAG Module   │     │
│  │ (JWT)        │  │ (SSE Stream) │  │ (Chunking)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ AI Module    │  │ Config       │  │ Logging      │     │
│  │ (Gemini)     │  │ (Zod)        │  │ (Pino)       │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────┬──────────────┬──────────────┬────────────────┘
              │              │              │
    ┌─────────▼───┐  ┌───────▼──────┐  ┌───▼────────┐
    │ PostgreSQL  │  │    Redis     │  │  Pinecone  │
    │  (Prisma)   │  │   (Cache)    │  │  (Vectors) │
    └─────────────┘  └──────────────┘  └────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 10.x
- Docker & Docker Compose (for databases)
- API keys: [Gemini AI](https://ai.google.dev/), [Pinecone](https://www.pinecone.io/)

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/jarvis-ai-assistant.git
cd jarvis-ai-assistant

# Install dependencies
pnpm install

# Set up environment variables
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# Configure your API keys in apps/api/.env
# GEMINI_API_KEY=your_gemini_key
# PINECONE_API_KEY=your_pinecone_key
# JWT_SECRET=your_secret_key_min_32_chars
```

### Database Setup

```bash
# Start PostgreSQL & Redis
docker compose up -d

# Run migrations
cd apps/api
pnpm prisma migrate dev
pnpm prisma generate
```

### Development

```bash
# Run all apps in parallel (Turborepo)
pnpm dev

# Or run individually:
# Backend: http://localhost:3001
cd apps/api && pnpm dev

# Frontend: http://localhost:3000
cd apps/web && pnpm dev
```

### Production Build

```bash
# Build all apps
pnpm build

# Start production servers
pnpm start
```

### Docker Deployment

```bash
# Build and run all containers
docker compose up --build

# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Backend unit tests
cd apps/api && pnpm test

# E2E tests
cd apps/api && pnpm test:e2e

# Test coverage
cd apps/api && pnpm test:cov
```

## 📁 Project Structure

```
jarvis/
├── apps/
│   ├── api/                    # NestJS Backend
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/       # JWT Authentication
│   │   │   │   ├── chat/       # Chat & Streaming
│   │   │   │   ├── ai/         # Gemini Service
│   │   │   │   └── rag/        # RAG Pipeline
│   │   │   ├── common/         # PrismaService, RedisService
│   │   │   └── config/         # Environment validation
│   │   ├── prisma/             # Database schema
│   │   └── test/               # Unit & E2E tests
│   └── web/                    # Next.js Frontend
│       ├── src/
│       │   ├── app/            # App Router pages
│       │   ├── components/     # React components
│       │   ├── lib/            # API client, utils
│       │   └── stores/         # Zustand state
├── docker-compose.yml
├── turbo.json
└── pnpm-workspace.yaml
```

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16 | React framework with App Router |
| | React 19 | UI library with latest features |
| | Tailwind v4 | Utility-first CSS with CSS variables |
| | Framer Motion | Smooth animations |
| | Zustand | Lightweight state management |
| | TanStack Query | Server state & caching |
| **Backend** | NestJS 11 | Enterprise Node.js framework |
| | Prisma 7 | Type-safe ORM |
| | Pino | High-performance logging |
| | Helmet | Security headers |
| | Passport JWT | Authentication strategy |
| **AI/ML** | Gemini 2.5 Flash | Google's latest LLM |
| | Pinecone | Vector database for RAG |
| | text-embedding-004 | Embedding model |
| **Database** | PostgreSQL 16 | Relational database |
| | Redis 7 | In-memory cache |
| **DevOps** | Docker Compose | Container orchestration |
| | Turborepo | Monorepo build system |
| | pnpm | Fast package manager |
| **Testing** | Jest 30 | Unit testing framework |
| | Supertest | API integration tests |

## 🌍 Environment Variables

### Backend (`apps/api/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/jarvis` |
| `REDIS_HOST` | Redis hostname | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `PINECONE_API_KEY` | Pinecone API key | `your-key` |
| `PINECONE_INDEX` | Pinecone index name | `jarvis-vectors` |
| `JWT_SECRET` | JWT signing secret (32+ chars) | `your-super-secret-key` |
| `PORT` | API server port | `3001` |

### Frontend (`apps/web/.env.local`)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API endpoint | `http://localhost:3001` |

## 📚 API Documentation

### Authentication

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "securepass123"
}
```

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123"
}
```

### Chat (Protected Routes)

```http
GET /chat/stream?message=Hello&userId=123&useRag=false
Authorization: Bearer <jwt_token>
Accept: text/event-stream
```

```http
POST /chat/conversations
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "userId": "user-id",
  "title": "New Conversation"
}
```

## 🎨 Theme System

Jarvis includes 4 premium themes accessible via the theme switcher:

- **Light**: Clean, modern light theme
- **Dark**: Comfortable dark mode
- **AMOLED**: Pure black (#000) for OLED screens
- **Glass**: Glassmorphism with backdrop-blur

Themes use CSS variables in [globals.css](apps/web/src/app/globals.css) for seamless switching.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Gemini AI for the powerful language model
- Pinecone for vector search capabilities
- NestJS & Next.js communities for excellent frameworks
- All open-source contributors

## 📧 Contact

Built by **Sandarsh J N**

- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Profile](https://linkedin.com/in/yourprofile)

---

<div align="center">
  <strong>⭐ Star this repo if you find it useful!</strong>
</div>
