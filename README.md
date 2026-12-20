# BuildBuddy AI — Prompt to Project Planner

A full-stack SaaS application that transforms plain-English software project ideas into structured, engineering-ready blueprints powered by **Google Gemini** and **Anthropic Claude** (with an explicit, zero-cost **Demo Preview Mode** when API keys are not configured).

Built with **React + Vite + Modern CSS** on the frontend, **Java 26 + Spring Boot 4.2 + Spring Data JPA + Hibernate** on the backend, and **H2** for local development with a ready-to-activate **MySQL** profile.

---

## Key Features

- **Dual-AI Provider Selection:** Choose between **Google Gemini** (`gemini-2.5-flash`) and **Anthropic Claude** (`claude-sonnet-4-20250514`) through a pluggable Spring service strategy (`AiClient`).
- **Explicit Demo Preview Mode:** Test every workflow locally without exposing credentials or incurring API costs. Demo blueprints are clearly badged `DEMO PREVIEW`—live AI calls are never silently faked.
- **12-Section Engineering Blueprints:**
  1. Project Overview
  2. Problem Statement
  3. Objectives
  4. Functional Requirements
  5. Non-Functional Requirements
  6. Prioritized Core Features (`MUST` / `SHOULD` / `COULD`)
  7. Recommended Technology Stack + Justification
  8. Relational Database Schema (tables, columns, SQL types, constraints, relationships)
  9. REST API Endpoint Suggestions (methods, routes, auth flags, expandable JSON payloads)
  10. System Architecture (pattern, visual component flow, data flow, deployment strategy)
  11. Phased Development Roadmap
  12. Estimated Project Complexity, Timeline, Team Size & Risks
- **Full CRUD & Versioning:** Generate, view, save/bookmark, edit (auto-incrementing version `v1 -> v2`), regenerate with custom refinement notes, search/filter/sort, and delete project plans.
- **Export & Print:** One-click **Export `.md`**, **Copy Markdown**, and print-friendly layout.
- **Modern Responsive SaaS UI:** Landing page, Dashboard with KPIs & complexity distribution, Planner Studio with animated multi-step loading state, tabbed Blueprint Results view, Saved Projects grid, Light/Dark theme toggle, and mobile navigation.

---

## Architecture Overview

```text
BuildBuddy-AI/
├── backend/                          # Java Spring Boot 4.2.1 REST API
│   ├── pom.xml
│   └── src/
│       ├── main/java/BuildBuddyAI/
│       │   ├── BackendApplication.java
│       │   ├── config/               # CORS, HttpClient, AI properties, DataSeeder
│       │   ├── controller/           # Health, AiProvider, ProjectPlan controllers
│       │   ├── dto/                  # Request/Response records & Jakarta validation
│       │   ├── entity/               # JPA ProjectPlan entity & enums (H2 + MySQL portable)
│       │   ├── exception/            # Global @RestControllerAdvice & custom exceptions
│       │   ├── repository/           # Spring Data JPA repository
│       │   └── service/
│       │       ├── AiPlannerService.java
│       │       ├── ProjectPlanService.java
│       │       ├── MarkdownExporter.java
│       │       └── ai/               # AiClient, GeminiClient, ClaudeClient, PlanJsonParser, DemoPlanGenerator
│       ├── main/resources/
│       │   ├── application.properties        # H2 local dev (file-backed ./data/buildbuddydb)
│       │   └── application-mysql.properties  # MySQL production profile
│       └── test/                     # JUnit 5 + Spring MockMvc integration tests
├── frontend/                         # React 19 + Vite 8 + Modern CSS
│   ├── vite.config.js                # Proxies /api -> http://localhost:8080
│   └── src/
│       ├── api.js                    # Typed REST API helper
│       ├── index.css                 # Full design system (light/dark themes, responsive)
│       ├── components/               # Navbar, Icons, Modal, PlanModals, Toast
│       └── pages/                    # Landing, Dashboard, Generate, ProjectDetail, SavedProjects
└── .env.example                      # Safe environment variable template
```

---

## Environment Variables (Secrets)

Never commit real API keys to Git. Copy `.env.example` as a reference and set environment variables in your shell or OS:

**Windows PowerShell (current session):**
```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
$env:ANTHROPIC_API_KEY="your-anthropic-api-key"
```

**macOS / Linux:**
```bash
export GEMINI_API_KEY="your-gemini-api-key"
export ANTHROPIC_API_KEY="your-anthropic-api-key"
```

Optional overrides: `GEMINI_MODEL`, `CLAUDE_MODEL`, `PORT`, `CORS_ALLOWED_ORIGINS`, `AI_TIMEOUT_SECONDS`, `SEED_SAMPLE_DATA`.

---

## Running Locally

### 1. Start the Spring Boot Backend

```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-26.0.1"   # adjust to your JDK path
.\mvnw.cmd spring-boot:run
```

- API Base URL: `http://localhost:8080`
- Health Check: `http://localhost:8080/api/health`
- H2 Console: `http://localhost:8080/h2-console` (`jdbc:h2:mem:buildbuddydb`, user `sa`, blank password; override `DB_URL` e.g. `jdbc:h2:file:~/.buildbuddy/buildbuddydb` for file-backed persistence outside OneDrive)

### 2. Start the React + Vite Frontend

```powershell
cd frontend
npm install
npm run dev
```

*(On Windows PowerShell, if script execution policy blocks `npm`, use `npm.cmd run dev`.)*

- App URL: `http://localhost:5173`

### 3. Security & Authentication (Spring Security + JWT)

- Stateless **HS256 JWT** authentication backed by **BCrypt** password hashing (`User` entity + `app_users` table).
- Public endpoints: `/api/health`, `/api/ai/providers`, `/api/auth/register`, `/api/auth/login`.
- Protected endpoints: `/api/auth/me` and all `/api/projects/**` routes require `Authorization: Bearer <token>`.
- **Per-user data isolation:** every project query, update, regenerate, export, and delete is scoped to the authenticated user's ID.
- Demo portfolio login (seeded when `SEED_SAMPLE_DATA=true`):
  - **Email:** `demo@buildbuddy.ai`
  - **Password:** `DemoPass123!`

### 4. Connecting Gemini & Anthropic API Keys

Create a local `.env` file in the project root (already ignored by `.gitignore`) based on [`.env.example`](.env.example):

```env
GEMINI_API_KEY=your-google-gemini-key
ANTHROPIC_API_KEY=your-anthropic-claude-key
JWT_SECRET=your-random-32-plus-character-secret
```

Spring Boot automatically imports `.env` via `spring.config.import=optional:file:.env[.properties],optional:file:../.env[.properties]`, and `start-dev.ps1` forwards those variables to the backend process.

### 5. Cloud Deployment

- **Backend (Render Blueprint):** Deploy using [`render.yaml`](render.yaml) (Docker runtime, health check `/api/health`, auto-generated `JWT_SECRET`). Set `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, and `CORS_ALLOWED_ORIGINS` (your deployed frontend URL) in Render.
- **Frontend (Vercel or Netlify):** Deploy the `frontend/` directory using [`frontend/vercel.json`](frontend/vercel.json) or [`frontend/netlify.toml`](frontend/netlify.toml), and set `VITE_API_BASE_URL` to `https://<your-backend-host>/api`.

### 6. Switching to MySQL

Create a database named `buildbuddy_ai`, set your environment variables, and run:

```powershell
$env:MYSQL_URL="jdbc:mysql://localhost:3306/buildbuddy_ai?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:MYSQL_USERNAME="root"
$env:MYSQL_PASSWORD="your-password"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Public — service and database health status |
| `GET` | `/api/ai/providers` | Public — configured status & models for Gemini and Claude (never exposes keys) |
| `POST` | `/api/auth/register` | Public — create account & receive JWT token |
| `POST` | `/api/auth/login` | Public — authenticate & receive JWT token |
| `GET` | `/api/auth/me` | Auth required — fetch current user profile |
| `POST` | `/api/projects/generate` | Auth required — generate a structured plan (`GEMINI` or `CLAUDE`, or explicit `demoMode: true`) |
| `POST` | `/api/projects` | Auth required — save or clone a structured project plan |
| `GET` | `/api/projects` | Auth required — list current user's plans with optional `?q=`, `provider`, `complexity`, `savedOnly`, `sort` |
| `GET` | `/api/projects/stats` | Auth required — dashboard KPIs, complexity distribution, and recent projects |
| `GET` | `/api/projects/{id}` | Auth required — fetch full structured blueprint (owner only) |
| `PUT` | `/api/projects/{id}` | Auth required — update plan details & increment version (owner only) |
| `PATCH` | `/api/projects/{id}/saved` | Auth required — bookmark / unbookmark a plan (owner only) |
| `POST` | `/api/projects/{id}/regenerate` | Auth required — regenerate plan with chosen provider & refinement notes (owner only) |
| `DELETE` | `/api/projects/{id}` | Auth required — delete a project plan (owner only) |
| `GET` | `/api/projects/{id}/export/markdown` | Auth required — download full blueprint as a `.md` file (owner only) |

---

### One-Command Windows Launch

```powershell
.\start-dev.ps1
```

### Running with Docker + MySQL

```bash
docker compose up --build
```

- Frontend (Nginx): `http://localhost:3000`
- Backend API: `http://localhost:8080/api/health`
- MySQL: `localhost:3306` (`buildbuddy_ai`)

Pass `GEMINI_API_KEY` and/or `ANTHROPIC_API_KEY` in your shell or a local `.env` file (never committed).

---

## Testing & Verification

```powershell
# Backend JUnit 5 + Spring MockMvc tests
cd backend
.\mvnw.cmd test

# Frontend lint & production build
cd frontend
npm.cmd run lint
npm.cmd run build
```
