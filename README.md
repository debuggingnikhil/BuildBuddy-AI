# BuildBuddy AI

**Prompt to Project Planner** — a full-stack web application that turns plain-English software ideas into structured technical blueprints using **Google Gemini** or **Anthropic Claude**.

- **Live App:** https://build-buddy-ai.vercel.app
- **Backend API:** https://buildbuddy-ai-backend.onrender.com/api/health
- **Demo Account:** `demo@buildbuddy.ai` / `DemoPass123!`

---

## Overview

BuildBuddy AI helps developers, students, and hackathon teams go from a rough product idea to a concrete engineering spec. Enter a prompt, pick your AI provider (or use the built-in Demo Preview mode when offline), and get a complete 12-part blueprint stored in your personal workspace:

- Project overview, problem statement, and measurable objectives
- Functional and non-functional requirements
- Prioritized feature list (`MUST` / `SHOULD` / `COULD`)
- Recommended tech stack with rationale
- Relational database schema (tables, columns, types, constraints, relationships)
- REST API endpoint specs with sample request/response JSON
- System architecture components, data flow, and deployment strategy
- Phased development roadmap, timeline, team size, and risk mitigations

You can edit any section in a structured editor, clone plans to compare variations, regenerate with refinement notes, bookmark favorites, search/filter history, and export any blueprint as Markdown or print-ready PDF.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, CSS custom properties (light/dark mode, responsive layout)
- **Backend:** Java 26, Spring Boot 4.2, Spring Web MVC, Spring Security (stateless HS256 JWT + BCrypt), Spring Data JPA, Hibernate, Jakarta Validation
- **Database:** H2 (local development & container default), MySQL 8 (`mysql` Spring profile)
- **AI Providers:** Google Gemini REST API (`gemini-2.5-flash`), Anthropic Claude Messages API (`claude-sonnet-4-20250514`)
- **Deployment:** Docker, Docker Compose, Render (`render.yaml`), Vercel (`frontend/vercel.json`)

---

## Project Structure

```text
BuildBuddy-AI/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       ├── main/java/BuildBuddyAI/
│       │   ├── BackendApplication.java
│       │   ├── config/          # CORS, HttpClient, AI properties, DataSeeder
│       │   ├── controller/      # Auth, ProjectPlan, AiProvider, Health
│       │   ├── dto/             # Request/Response records with validation
│       │   ├── entity/          # User, ProjectPlan, domain enums
│       │   ├── exception/       # GlobalExceptionHandler & domain exceptions
│       │   ├── repository/      # UserRepository, ProjectPlanRepository
│       │   ├── security/        # SecurityConfig, JwtService, JwtAuthenticationFilter
│       │   └── service/         # AuthService, ProjectPlanService, AiPlannerService,
│       │                        # MarkdownExporter, ai/{GeminiClient,ClaudeClient,PlanJsonParser,DemoPlanGenerator}
│       ├── main/resources/
│       │   ├── application.properties
│       │   └── application-mysql.properties
│       └── test/java/BuildBuddyAI/
│           └── ProjectPlanApiTests.java
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vercel.json
│   ├── netlify.toml
│   ├── vite.config.js
│   └── src/
│       ├── api.js
│       ├── index.css
│       ├── components/          # Navbar, Icons, Modal, PlanModals, Toast
│       └── pages/               # LandingPage, AuthPage, DashboardPage, GeneratePage,
│                                # ProjectDetailPage, SavedProjectsPage
├── docker-compose.yml
├── render.yaml
├── start-dev.ps1
└── .env.example
```

---

## Local Setup

### 1. Environment Variables

Copy `.env.example` to `.env` in the project root and add your keys:

```env
GEMINI_API_KEY=your-google-gemini-key
ANTHROPIC_API_KEY=your-anthropic-claude-key
JWT_SECRET=your-random-32-plus-character-secret
```

Spring Boot loads `.env` automatically if present. If no AI keys are configured, you can still use **Demo Preview Mode** in Planner Studio to test all workflows locally.

### 2. Run Backend & Frontend

**Windows (one command):**
```powershell
.\start-dev.ps1
```

**Or manually in two terminals:**
```powershell
# Terminal 1 - Backend (http://localhost:8080)
cd backend
.\mvnw.cmd spring-boot:run

# Terminal 2 - Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

- H2 Console: `http://localhost:8080/h2-console` (`jdbc:h2:mem:buildbuddydb`, user `sa`, blank password)

### 3. Run with Docker + MySQL

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8080/api/health`
- MySQL: `localhost:3306` (`buildbuddy_ai`)

### 4. Switching to MySQL Locally

```powershell
$env:MYSQL_URL="jdbc:mysql://localhost:3306/buildbuddy_ai?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:MYSQL_USERNAME="root"
$env:MYSQL_PASSWORD="your-password"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

---

## API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service & database health check |
| `GET` | `/api/ai/providers` | Public | Configured status and model names for Gemini & Claude |
| `POST` | `/api/auth/register` | Public | Register a new user and return a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a JWT |
| `GET` | `/api/auth/me` | JWT | Current authenticated user profile |
| `POST` | `/api/projects/generate` | JWT | Generate a new 12-section project plan |
| `POST` | `/api/projects` | JWT | Save or clone a structured project plan |
| `GET` | `/api/projects` | JWT | List current user's plans (`?q=`, `provider`, `complexity`, `savedOnly`, `sort`) |
| `GET` | `/api/projects/stats` | JWT | Dashboard KPIs, complexity breakdown, and recent plans |
| `GET` | `/api/projects/{id}` | JWT | Get full plan details (owner only) |
| `PUT` | `/api/projects/{id}` | JWT | Update plan and increment version (owner only) |
| `PATCH` | `/api/projects/{id}/saved` | JWT | Toggle bookmark status (owner only) |
| `POST` | `/api/projects/{id}/regenerate` | JWT | Regenerate plan with refinement prompt (owner only) |
| `DELETE` | `/api/projects/{id}` | JWT | Delete plan (owner only) |
| `GET` | `/api/projects/{id}/export/markdown` | JWT | Download plan as `.md` (owner only) |

---

## Tests & Build

```bash
# Backend integration tests (JUnit 5 + MockMvc)
cd backend && ./mvnw test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```
