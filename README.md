# 🚀 NexCode — Cloud IDE & Autonomous AI Agent Platform

NexCode is a full-featured, next-generation browser-based Cloud IDE and autonomous AI coding platform. It features an in-browser Monaco code editor, dynamic project workspaces, live preview, an integrated cloud terminal powered by WebSockets and xterm.js, LangGraph-driven AI code-generation agents, and Razorpay credit billing.

---

## 🌟 Key Features

- **⚡ Full-Featured Cloud IDE**: Monaco Editor with syntax highlighting, multi-tab buffer management, and automatic tree synchronization.
- **🖥️ Integrated Web Terminal**: Real-time interactive bash/powershell terminal with xterm.js powered by Socket.IO streams.
- **🤖 Autonomous AI Coding Agent**: Powered by LangGraph and OpenRouter with tools to inspect workspace files, create files, and write code directly into projects.
- **📁 Virtual File System**: High-performance hierarchical file tree stored in MongoDB Atlas with disk synchronizer.
- **🔐 Secure Cross-Domain Auth**: Firebase Google Authentication paired with Redis distributed sessions (`httpOnly`, `secure`, `sameSite: "none"` cookies).
- **💳 Credit & Payment System**: Integrated Razorpay payment workflow for purchasing AI generation credits with transaction verification.
- **🛡️ Microservices Architecture**: Express API Gateway with automated child-process supervisor for zero-downtime, single-container deployment.

---

## 🏗️ Architecture

```
                                  ┌───────────────────────┐
                                  │   Frontend (Vercel)   │
                                  │   React 19 + Vite     │
                                  │ Monaco + XTerm + RTK  │
                                  └──────────┬────────────┘
                                             │ HTTPS / WSS
                                             ▼
                                  ┌───────────────────────┐
                                  │  API Gateway (Render) │
                                  │   Reverse Proxy & WS  │
                                  └──────────┬────────────┘
                                             │
      ┌─────────────┬─────────────┬──────────┴──┬─────────────┬─────────────┐
      ▼             ▼             ▼             ▼             ▼             ▼
┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐
│Auth Svc   │ │Project Svc│ │ File Svc  │ │  AI Svc   │ │Terminal Svc│ │Payment Svc│
│Port :8001 │ │Port :8002 │ │Port :8008 │ │Port :8007 │ │Port :8009 │ │Port :8006 │
└─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘
      │             │             │             │             │             │
      └─────────────┴─────────────┼─────────────┴─────────────┴─────────────┘
                                  ▼
                  ┌───────────────────────────────┐
                  │ MongoDB Atlas & Upstash Redis │
                  └───────────────────────────────┘
```

---

## 📂 Project Structure

```
NexCode/
├── .gitignore                    # Root gitignore protecting all secrets & build artifacts
├── .env.example                  # Global environment variables template
├── README.md                     # Project documentation
├── backend/
│   ├── dev.js                    # Local multi-service launcher
│   ├── package.json              # Backend root & Render install scripts
│   ├── gateway/                  # Public API Gateway (CORS, Auth proxy, WebSockets)
│   ├── shared/redis/             # Resilient Redis client with auto-reconnect
│   └── services/
│       ├── auth/                 # Firebase Admin authentication & session management
│       ├── project/              # Project creation, listing, metadata
│       ├── file/                 # Virtual file system & tree management
│       ├── ai/                   # LangGraph agent & OpenRouter LLM tools
│       ├── terminal/             # PTY / child_process socket runner
│       └── payment/              # Razorpay checkout & credits management
└── frontend/
    ├── .env.example              # Frontend environment variables template
    ├── vercel.json               # Vercel SPA rewrite configuration
    ├── index.html                # HTML root with Razorpay SDK
    ├── vite.config.js            # Vite bundler configuration
    └── src/
        ├── components/           # Editor, Terminal, AiChat, Explorer, Preview
        ├── features/             # Axios API calls
        ├── pages/                # Dashboard, ProjectPage, Plan
        └── redux/                # Global state slices
```

---

## 🛠️ Local Development

### 1. Prerequisites
- **Node.js**: v18 or higher
- **Redis**: Local Redis server running on port 6379 OR free [Upstash Redis](https://upstash.com)
- **MongoDB**: MongoDB Atlas connection URI

### 2. Install Dependencies
```bash
# Frontend
cd frontend
npm install

# Backend & all microservices
cd ../backend
npm run install:all
```

### 3. Start Services
```bash
# Start backend microservices (Gateway + 6 services)
cd backend
npm run dev

# Start frontend
cd ../frontend
npm run dev
```

---

## 🚀 Production Deployment Guide

### A. Deploy Backend to Render

1. Go to [Render Dashboard](https://dashboard.render.com/) and click **New > Web Service**.
2. Connect your GitHub repository: `https://github.com/Suraj-9891/NexCode`.
3. Configure the service settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run install:all`
   - **Start Command**: `npm start`
4. Set the following **Environment Variables** in Render:
   - `NODE_ENV`: `production`
   - `FRONTEND_URL`: `https://your-nexcode-frontend.vercel.app`
   - `MONGODB_URI`: `mongodb+srv://<user>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority`
   - `REDIS_URL`: `rediss://default:<password>@<host>.upstash.io:6379`
   - `OPENROUTER_API_KEY`: `sk-or-v1-...`
   - `OPENROUTER_MODEL`: `openrouter/free`
   - `RAZORPAY_KEY_ID`: `rzp_live_...`
   - `RAZORPAY_KEY_SECRET`: `your_razorpay_secret`
   - `FIREBASE_SERVICE_ACCOUNT`: *Paste the complete JSON text of your Firebase `serviceAccountKey.json`*
   - `WORKSPACE_BASE_DIR`: *(Optional)* Absolute path if attaching a persistent Render Disk (e.g. `/var/data/vertex-ai`). Defaults to `/tmp/vertex-ai`.

### Running Automated Verification Tests

To verify workspace isolation, tree normalization, physical file synchronization, package installation, terminal service auto-boot, supervisor auto-restart, and preview routing:
```bash
cd backend
npm test
```

### Terminal Service & WebSocket Architecture

- **Automatic Service Boot & Supervision**: When the Gateway starts up, the process supervisor launches Terminal Service (`backend/services/terminal/index.js`) along with all microservices. If any service exits or encounters an unexpected error, the supervisor automatically restarts it with exponential backoff and a 25s watchdog loop.
- **On-Demand Revival**: Whenever a client connects to the web terminal via `/socket.io`, the Gateway verifies health and revives Terminal Service on-demand if it was stopped.
- **Single Public Port on Render**: Render only exposes the Gateway's public port (`10000` / `8000`). Internal microservices bind to `127.0.0.1`. The Gateway transparently proxies HTTP and WebSocket traffic (`/socket.io`) directly to Terminal Service.
- **Diagnostic Endpoint**: Check live terminal service health at any time:
  ```http
  GET /api/terminal/health
  ```
  Returns: `{ "status": "ok", "service": "terminal", "port": 8009, "target": "http://127.0.0.1:8009" }`

### B. Deploy Frontend to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/) and click **Add New > Project**.
2. Select your repository: `NexCode`.
3. Configure the project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
4. Add the following **Environment Variables** in Vercel:
   - `VITE_FIREBASE_API_KEY`: *Your Firebase web API key*
   - `VITE_SERVER_URL`: `https://<your-render-backend-name>.onrender.com`
   - `VITE_TERMINAL_SERVICE_URL`: `https://<your-render-backend-name>.onrender.com`
5. Click **Deploy**.

---

## ⏰ 24/7 Keep-Alive via cron-job.org

Render's free tier spins down web services after 15 minutes of inactivity. To keep NexCode continuously warm with zero cold-start delay:

1. Create a free account at [cron-job.org](https://cron-job.org/).
2. Click **Create Cronjob**.
3. Set the parameters:
   - **Title**: `NexCode Render Keep-Alive`
   - **URL**: `https://<your-render-backend-name>.onrender.com/health`
   - **Execution Schedule**: **Every 10 minutes**
   - **Request Method**: `GET`
4. Save the cron job. Your backend will stay active 24/7.

---

## 📄 License

This project is licensed under the ISC License.
