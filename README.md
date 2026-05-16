# 🦖 Raptor AI

A full-stack AI chat application powered by **GPT-4o** and real-time **web search**, built with a ChatGPT-style dark mode UI. Raptor AI answers your questions with up-to-date information from the web, maintains full conversation history, and supports seamless multi-turn dialogue.

---

## ✨ Features

- 🔍 **Web-augmented AI responses** — Every new query is enriched with live web search results via Tavily AI before being sent to GPT-4o.
- 💬 **Real-time streaming** — AI responses stream token-by-token directly to the UI, just like ChatGPT.
- 🗂️ **Persistent conversation history** — All chats are saved to a PostgreSQL database and accessible from the sidebar.
- 🔄 **Multi-turn follow-up** — Continue any saved conversation with full context from the previous messages.
- 🔐 **OAuth Authentication** — Sign in with Google or GitHub via Supabase Auth.
- 🌑 **Dark mode by default** — Clean, premium dark UI closely inspired by ChatGPT's interface.
- 📱 **Responsive design** — Collapsible sidebar and adaptive layout for desktop and mobile.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| [React](https://react.dev) | UI framework |
| [Bun](https://bun.sh) | Runtime, bundler & dev server |
| [React Router v7](https://reactrouter.com) | Client-side routing |
| [Tailwind CSS v4](https://tailwindcss.com) | Utility-first styling |
| [Supabase JS](https://supabase.com/docs/reference/javascript) | Auth client |
| [Axios](https://axios-http.com) | HTTP client |
| [Lucide React](https://lucide.dev) | Icon library |

### Backend
| Technology | Purpose |
|---|---|
| [Bun](https://bun.sh) | Runtime |
| [Express](https://expressjs.com) | HTTP server |
| [Prisma](https://www.prisma.io) | ORM & database client |
| [PostgreSQL](https://www.postgresql.org) (via Supabase) | Database |
| [Supabase Auth](https://supabase.com/auth) | Authentication & session management |
| [Tavily AI](https://tavily.com) | Real-time web search |
| [Vercel AI SDK](https://sdk.vercel.ai) | LLM streaming |
| [OpenAI GPT-4o](https://openai.com) | Language model |

---

## 📁 Project Structure

```
Project/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (User, Conversation, Message)
│   │   └── generated/          # Auto-generated Prisma client
│   ├── index.ts                # Express server & API endpoints
│   ├── middleware.ts            # Supabase auth middleware
│   ├── db.ts                   # Prisma client instance
│   ├── prompt.ts               # System prompt & prompt templates
│   └── .env                    # Environment variables (not committed)
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Sidebar.tsx      # Left nav: conversations list & user profile
        │   └── ChatArea.tsx     # Main chat: message feed & input box
        ├── pages/
        │   ├── Dashboard.tsx    # Main app shell: state, streaming & API calls
        │   └── Auth.tsx         # Login page (Google & GitHub OAuth)
        ├── lib/
        │   ├── client.ts        # Supabase client factory
        │   └── config.ts        # App-wide constants (e.g. BACKEND_URL)
        ├── App.tsx              # Router setup
        └── frontend.tsx         # React entry point
```

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) v1.0+
- A [Supabase](https://supabase.com) project
- An [OpenAI](https://platform.openai.com) API key
- A [Tavily AI](https://tavily.com) API key

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/raptor-ai.git
cd raptor-ai
```

---

### 2. Backend Setup

```bash
cd backend
bun install
```

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="postgresql://..."         # Your Supabase PostgreSQL connection string
SUPABASE_URL="https://xxx.supabase.co"  # Your Supabase project URL
SUPABASE_ANON_KEY="eyJ..."              # Your Supabase anon key
OPENAI_API_KEY="sk-..."                 # Your OpenAI API key
TAVILY_API_KEY="tvly-..."               # Your Tavily API key
```

Run the database migration:

```bash
bunx prisma migrate dev
```

Start the backend server:

```bash
bun index.ts
```

The backend will be running at `http://localhost:3001`.

---

### 3. Frontend Setup

```bash
cd frontend
bun install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_SUPABASE_URL="https://xxx.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJ..."
VITE_BACKEND_URL="http://localhost:3001"
```

Start the dev server:

```bash
bun dev
```

The app will be running at `http://localhost:5173`.

---

## 🔌 API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/Conversations` | List all conversations for the authenticated user |
| `GET` | `/Conversations/:id` | Fetch a single conversation with its full message history |
| `POST` | `/Raptor_ask` | Start a new web-search-augmented AI chat |
| `POST` | `/Raptor_ask/Follow_Up` | Send a follow-up message in an existing conversation |

All endpoints require a valid Supabase JWT passed in the `Authorization` header.

---

## 🔐 Authentication Flow

1. User signs in via Supabase OAuth (Google or GitHub).
2. Supabase returns a JWT session token.
3. The frontend sends the JWT in the `Authorization` header with every API request.
4. The backend middleware validates the JWT against Supabase, extracts the user, and auto-creates a database record for new users.

---

## 📄 License

MIT
