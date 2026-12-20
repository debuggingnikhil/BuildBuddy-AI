package BuildBuddyAI.service.ai;

import BuildBuddyAI.dto.PlanSections;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Generates realistic, domain-tailored sample blueprints strictly when the user
 * explicitly requests Demo Preview Mode (e.g., before configuring GEMINI_API_KEY
 * or ANTHROPIC_API_KEY). Never invoked silently.
 */
@Component
public class DemoPlanGenerator {

    public PlanSections.StructuredPlan generate(
            String prompt,
            String targetAudience,
            String preferredStack,
            String refinementInstructions
    ) {
        String lower = (prompt + " " + (refinementInstructions == null ? "" : refinementInstructions))
                .toLowerCase(Locale.ROOT);
        String audience = (targetAudience == null || targetAudience.isBlank())
                ? "software teams, early adopters, and end users"
                : targetAudience.trim();

        String domain = detectDomain(lower);
        String title = buildTitle(prompt, domain);
        String stackNote = (preferredStack == null || preferredStack.isBlank())
                ? "React + Vite frontend paired with a Java Spring Boot REST API and relational database."
                : "Tailored around your preferred stack (" + preferredStack.trim() + ") with clean modular boundaries.";

        List<String> frontend = preferredStack != null && preferredStack.toLowerCase(Locale.ROOT).contains("next")
                ? List.of("Next.js", "React 19", "TypeScript", "Tailwind CSS")
                : List.of("React 19", "Vite", "Modern CSS Variables", "Responsive Design System");

        List<String> backend = List.of("Java 21+", "Spring Boot", "Spring Web MVC", "Spring Data JPA", "Bean Validation");
        List<String> database = List.of("H2 (local dev)", "MySQL 8 (production)", "Redis (caching & rate limiting)");

        String extraNote = (refinementInstructions != null && !refinementInstructions.isBlank())
                ? " Refined with focus on: " + refinementInstructions.trim() + "."
                : "";

        return switch (domain) {
            case "FINTECH" -> buildFintechPlan(title, prompt, audience, stackNote, extraNote, frontend, backend, database);
            case "HEALTH" -> buildHealthPlan(title, prompt, audience, stackNote, extraNote, frontend, backend, database);
            case "EDTECH" -> buildEdtechPlan(title, prompt, audience, stackNote, extraNote, frontend, backend, database);
            case "ECOMMERCE" -> buildEcommercePlan(title, prompt, audience, stackNote, extraNote, frontend, backend, database);
            default -> buildGeneralSaasPlan(title, prompt, audience, stackNote, extraNote, frontend, backend, database);
        };
    }

    private String detectDomain(String lower) {
        if (containsAny(lower, "budget", "expense", "finance", "invoice", "bank", "wallet", "payment", "crypto", "stock")) {
            return "FINTECH";
        }
        if (containsAny(lower, "health", "clinic", "hospital", "doctor", "patient", "fitness", "workout", "medical", "mental")) {
            return "HEALTH";
        }
        if (containsAny(lower, "learn", "course", "student", "quiz", "tutor", "study", "school", "education", "exam", "lms")) {
            return "EDTECH";
        }
        if (containsAny(lower, "shop", "store", "ecommerce", "e-commerce", "marketplace", "product", "cart", "checkout", "order")) {
            return "ECOMMERCE";
        }
        return "GENERAL";
    }

    private boolean containsAny(String text, String... keywords) {
        for (String k : keywords) {
            if (text.contains(k)) return true;
        }
        return false;
    }

    private String buildTitle(String prompt, String domain) {
        String trimmed = prompt.trim().replaceAll("\\s+", " ");
        String[] words = trimmed.split(" ");
        if (words.length <= 5 && trimmed.length() <= 48) {
            return capitalize(trimmed.replaceAll("[.!?]+$", ""));
        }
        return switch (domain) {
            case "FINTECH" -> "FinPulse — Smart Finance Platform";
            case "HEALTH" -> "CareSync — Connected Health Hub";
            case "EDTECH" -> "StudyFlow — Adaptive Learning Platform";
            case "ECOMMERCE" -> "MarketCraft — Modern Commerce Suite";
            default -> "FlowForge — Intelligent Workspace Platform";
        };
    }

    private String capitalize(String s) {
        if (s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    private PlanSections.StructuredPlan buildFintechPlan(
            String title, String prompt, String audience, String stackNote, String extraNote,
            List<String> frontend, List<String> backend, List<String> database
    ) {
        return new PlanSections.StructuredPlan(
                title,
                "A personal and team finance intelligence web application built around your idea: \"" + summarizePrompt(prompt) + "\". It centralizes transactions, automates smart categorization, tracks budgets in real time, and surfaces actionable spending insights for " + audience + "." + extraNote,
                "Users struggle with scattered banking statements, manual spreadsheets, and delayed visibility into recurring subscriptions and cash-flow anomalies—leading to missed savings goals and avoidable overdrafts.",
                List.of(
                        "Centralize income, expenses, and recurring bills in one responsive dashboard.",
                        "Reduce manual categorization effort by 80% with rule-based and AI-assisted tagging.",
                        "Deliver real-time budget threshold alerts before overspending occurs.",
                        "Export audit-ready monthly financial summaries in CSV and PDF formats.",
                        "Maintain strict data privacy, encryption in transit, and clear access controls."
                ),
                List.of(
                        "User registration, login, and role-based session management.",
                        "CRUD operations for accounts, categories, transactions, and recurring bills.",
                        "Interactive monthly budget limits with percentage-consumed progress indicators.",
                        "CSV statement import with duplicate transaction detection.",
                        "AI-powered spending insights and anomaly summary generation.",
                        "Multi-currency formatting and filterable search by date, category, and merchant.",
                        "Downloadable monthly reports and net cash-flow trend charts."
                ),
                List.of(
                        "API p95 response time under 250ms for standard dashboard queries.",
                        "TLS 1.3 encryption in transit and BCrypt/Argon2 password hashing at rest.",
                        "Idempotent transaction import endpoints preventing double-counting.",
                        "WCAG 2.1 AA contrast compliance and full keyboard navigation.",
                        "Zero secrets hardcoded; API keys and DB credentials injected via environment variables.",
                        "Automated daily database backups and graceful error handling with correlation IDs."
                ),
                List.of(
                        new PlanSections.FeatureItem("Smart Transaction Ledger", "Fast search, inline editing, tagging, and duplicate detection for imported statements.", "MUST"),
                        new PlanSections.FeatureItem("Adaptive Budgets", "Monthly category envelopes with 75%/90%/100% alert thresholds.", "MUST"),
                        new PlanSections.FeatureItem("Recurring Bill Radar", "Automatically detect subscriptions and forecast upcoming 30-day cash flow.", "MUST"),
                        new PlanSections.FeatureItem("AI Cash-Flow Coach", "Plain-English monthly insights highlighting anomalies and saving opportunities.", "SHOULD"),
                        new PlanSections.FeatureItem("Goal Savings Buckets", "Track progress toward emergency funds, travel, or tuition targets.", "SHOULD"),
                        new PlanSections.FeatureItem("CSV/PDF Export", "One-click monthly financial statement exports for taxes or sharing.", "COULD")
                ),
                new PlanSections.TechStackSpec(
                        frontend, backend, database,
                        List.of("Gemini / Claude API (spending insights)", "Apache Commons CSV (statement parsing)", "Email/Webhook notifications"),
                        List.of("Docker", "GitHub Actions CI/CD", "Nginx Reverse Proxy", "Managed MySQL"),
                        stackNote + " Using Spring Data JPA with standard SQL entities allows seamless local development on H2 and zero-rewrite migration to MySQL."
                ),
                List.of(
                        new PlanSections.SchemaTable("users", "Registered application users and preferences", List.of(
                                new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                                new PlanSections.SchemaColumn("email", "VARCHAR(180)", "UNIQUE, NOT NULL"),
                                new PlanSections.SchemaColumn("password_hash", "VARCHAR(255)", "NOT NULL"),
                                new PlanSections.SchemaColumn("currency", "VARCHAR(8)", "DEFAULT 'USD'"),
                                new PlanSections.SchemaColumn("created_at", "TIMESTAMP", "NOT NULL")
                        ), List.of("1:N with accounts", "1:N with budgets")),
                        new PlanSections.SchemaTable("accounts", "Bank, wallet, or credit accounts", List.of(
                                new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                                new PlanSections.SchemaColumn("user_id", "BIGINT", "FOREIGN KEY -> users.id"),
                                new PlanSections.SchemaColumn("name", "VARCHAR(100)", "NOT NULL"),
                                new PlanSections.SchemaColumn("account_type", "VARCHAR(32)", "CHECKING|SAVINGS|CREDIT"),
                                new PlanSections.SchemaColumn("balance", "DECIMAL(14,2)", "NOT NULL DEFAULT 0")
                        ), List.of("1:N with transactions")),
                        new PlanSections.SchemaTable("transactions", "Recorded income and expense entries", List.of(
                                new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                                new PlanSections.SchemaColumn("account_id", "BIGINT", "FOREIGN KEY -> accounts.id"),
                                new PlanSections.SchemaColumn("category", "VARCHAR(64)", "NOT NULL"),
                                new PlanSections.SchemaColumn("amount", "DECIMAL(14,2)", "NOT NULL"),
                                new PlanSections.SchemaColumn("merchant", "VARCHAR(140)", "NULLABLE"),
                                new PlanSections.SchemaColumn("occurred_on", "DATE", "NOT NULL")
                        ), List.of("N:1 with accounts")),
                        new PlanSections.SchemaTable("budgets", "Monthly category spending limits", List.of(
                                new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                                new PlanSections.SchemaColumn("user_id", "BIGINT", "FOREIGN KEY -> users.id"),
                                new PlanSections.SchemaColumn("category", "VARCHAR(64)", "NOT NULL"),
                                new PlanSections.SchemaColumn("monthly_limit", "DECIMAL(14,2)", "NOT NULL"),
                                new PlanSections.SchemaColumn("period_month", "VARCHAR(7)", "YYYY-MM, NOT NULL")
                        ), List.of("N:1 with users"))
                ),
                List.of(
                        new PlanSections.ApiEndpointItem("POST", "/api/v1/auth/register", "Register a new user account", "{\"email\":\"a@b.com\",\"password\":\"***\"}", "{\"id\":1,\"email\":\"a@b.com\"}", false),
                        new PlanSections.ApiEndpointItem("GET", "/api/v1/dashboard/summary", "Fetch KPI totals, cash flow, and budget alerts", "None", "{\"netCashFlow\":1420.50,\"alerts\":[]}", true),
                        new PlanSections.ApiEndpointItem("GET", "/api/v1/transactions", "Filter transactions by date, category, or search term", "None", "{\"items\":[],\"total\":0}", true),
                        new PlanSections.ApiEndpointItem("POST", "/api/v1/transactions", "Create a transaction and recalculate account balance", "{\"accountId\":1,\"amount\":-42.50,\"category\":\"Food\"}", "{\"id\":99}", true),
                        new PlanSections.ApiEndpointItem("PUT", "/api/v1/transactions/{id}", "Update transaction metadata or category", "{\"category\":\"Travel\"}", "{\"id\":99,\"category\":\"Travel\"}", true),
                        new PlanSections.ApiEndpointItem("DELETE", "/api/v1/transactions/{id}", "Delete a transaction and adjust balance", "None", "204 No Content", true),
                        new PlanSections.ApiEndpointItem("POST", "/api/v1/transactions/import", "Upload CSV statement with duplicate skipping", "multipart/form-data CSV", "{\"imported\":34,\"skipped\":2}", true),
                        new PlanSections.ApiEndpointItem("POST", "/api/v1/insights/generate", "Generate AI summary of monthly spending trends", "{\"month\":\"2026-12\"}", "{\"summary\":\"...\",\"tips\":[]}", true)
                ),
                new PlanSections.ArchitectureSpec(
                        "A clean layered Spring Boot monolith serves JSON REST APIs to a responsive React SPA, isolating financial calculations, CSV ingestion, and AI insight orchestration behind explicit service interfaces.",
                        "Layered Modular Monolith",
                        List.of(
                                new PlanSections.ArchitectureComponent("Web Client", "Interactive dashboards, charts, filters, and forms", "React + Vite"),
                                new PlanSections.ArchitectureComponent("REST API Layer", "Auth, validation, DTO mapping, and error handling", "Spring Web MVC"),
                                new PlanSections.ArchitectureComponent("Domain Services", "Ledger math, budget checks, and CSV import rules", "Java Services"),
                                new PlanSections.ArchitectureComponent("AI Insights Adapter", "Pluggable Gemini/Claude prompt & JSON parsing", "Java HttpClient"),
                                new PlanSections.ArchitectureComponent("Persistence Layer", "ACID storage for ledgers and budgets", "Spring Data JPA + H2/MySQL")
                        ),
                        List.of(
                                "User signs in and loads dashboard KPIs from /api/v1/dashboard/summary.",
                                "REST controller validates request DTOs and delegates to domain services.",
                                "Transaction writes execute inside @Transactional boundaries to keep balances consistent.",
                                "AI adapter aggregates anonymized monthly category totals before requesting insights.",
                                "Structured JSON responses update charts and alert banners in the React UI."
                        ),
                        "Containerize backend and frontend with Docker; run H2 for local demos and switch to managed MySQL 8 with TLS in production."
                ),
                List.of(
                        new PlanSections.RoadmapPhase("Phase 1", "Foundation & Core Ledger", "Weeks 1-2", List.of("Spring Boot + React scaffolding", "H2/MySQL JPA schema & migrations", "Accounts and transaction CRUD APIs")),
                        new PlanSections.RoadmapPhase("Phase 2", "Budgets, Imports & Charts", "Weeks 3-4", List.of("Budget envelope engine & alerts", "CSV statement importer with dedupe", "Responsive dashboard visualizations")),
                        new PlanSections.RoadmapPhase("Phase 3", "AI Insights & Security Hardening", "Weeks 5-6", List.of("Gemini/Claude spending coach", "Input validation, rate limiting, audit logs", "Integration & unit test suite")),
                        new PlanSections.RoadmapPhase("Phase 4", "Polish & Deployment", "Week 7", List.of("CSV/PDF export", "Docker Compose & CI/CD pipeline", "Portfolio demo data & README"))
                ),
                new PlanSections.ComplexitySpec(
                        "MEDIUM", "6-8 weeks", "1-3 developers",
                        "Financial precision (BigDecimal), CSV edge cases, and secure handling of sensitive data raise complexity above a basic CRUD app while staying well within a portfolio or hackathon MVP scope.",
                        List.of("Floating-point rounding errors -> Enforce BigDecimal and DECIMAL(14,2) everywhere.", "Duplicate CSV imports -> Hash (account, date, amount, merchant) as an idempotency key.", "AI hallucinations on numbers -> Compute all totals in Java and pass pre-aggregated figures to AI.")
                ),
                List.of("fintech", "budgeting", "spring-boot", "react", "ai-insights")
        );
    }

    private PlanSections.StructuredPlan buildHealthPlan(
            String title, String prompt, String audience, String stackNote, String extraNote,
            List<String> frontend, List<String> backend, List<String> database
    ) {
        return genericStructured(
                title,
                "A connected health and wellness platform inspired by: \"" + summarizePrompt(prompt) + "\". It streamlines scheduling, progress tracking, care reminders, and AI-assisted wellness summaries for " + audience + "." + extraNote,
                "Patients and coaches face fragmented records, missed follow-ups, and confusing care plans across emails and standalone apps—reducing adherence and care outcomes.",
                List.of(
                        "Provide unified scheduling, reminders, and progress timelines.",
                        "Simplify daily check-ins to under 30 seconds on mobile devices.",
                        "Generate clear, non-diagnostic session summaries and follow-up checklists.",
                        "Enforce strict privacy boundaries and role-based record access."
                ),
                List.of(
                        "Patient and provider/coach role-based dashboards.",
                        "Appointment booking, rescheduling, and automated reminder states.",
                        "Structured check-in logs with trend visualization.",
                        "Care plan templates with assignable milestones and notes.",
                        "AI-assisted summary generation with clear medical disclaimer badges.",
                        "Searchable history and exportable wellness reports."
                ),
                List.of(
                        "Strict authorization verifying users can only access their own records.",
                        "Audit trail for every record create, update, and export action.",
                        "Mobile-first responsive layout usable on small phones.",
                        "Sub-300ms API response latency for calendar and history queries.",
                        "Clear accessibility labels and high-contrast status indicators."
                ),
                List.of(
                        new PlanSections.FeatureItem("Smart Scheduling", "Conflict-free slot booking, rescheduling, and status tracking.", "MUST"),
                        new PlanSections.FeatureItem("Daily Wellness Log", "Quick symptom, habit, or workout check-ins with trend charts.", "MUST"),
                        new PlanSections.FeatureItem("Actionable Care Plans", "Structured goals, milestones, and reminder schedules.", "MUST"),
                        new PlanSections.FeatureItem("AI Visit Summaries", "Turn raw session notes into clear patient-friendly takeaways.", "SHOULD"),
                        new PlanSections.FeatureItem("Reminder Engine", "Configurable email/in-app nudges for appointments and tasks.", "SHOULD"),
                        new PlanSections.FeatureItem("Exportable Progress PDF", "Clean summary view to share with specialists or coaches.", "COULD")
                ),
                frontend, backend, database, stackNote,
                "HIGH", "8-10 weeks", "2-3 developers",
                List.of("healthtech", "scheduling", "spring-boot", "wellness", "react")
        );
    }

    private PlanSections.StructuredPlan buildEdtechPlan(
            String title, String prompt, String audience, String stackNote, String extraNote,
            List<String> frontend, List<String> backend, List<String> database
    ) {
        return genericStructured(
                title,
                "An adaptive learning and study productivity platform for: \"" + summarizePrompt(prompt) + "\". Built for " + audience + ", it combines structured courses, spaced repetition, practice quizzes, and AI study guidance." + extraNote,
                "Learners often lose momentum when passive videos lack interactive checkpoints, personalized feedback, and clear mastery tracking across topics.",
                List.of(
                        "Boost retention with active recall quizzes and spaced repetition.",
                        "Personalize study roadmaps based on quiz accuracy and weak topics.",
                        "Give instructors or learners instant visibility into mastery progress.",
                        "Support quick mobile review sessions anywhere."
                ),
                List.of(
                        "Course, module, and lesson management with progress completion state.",
                        "Interactive quiz builder with instant explanations and score tracking.",
                        "AI-generated study plans, flashcards, and practice questions.",
                        "Streak tracker, daily goals, and weak-topic review queues.",
                        "Notes editor per lesson with full-text search.",
                        "Leaderboard or cohort progress analytics (optional toggle)."
                ),
                List.of(
                        "Fast page loads with optimistic UI for marking lessons complete.",
                        "Consistent JSON validation for AI-generated quiz questions.",
                        "Accessible keyboard shortcuts for flashcard flipping and quiz flow.",
                        "Scalable read caching for popular course catalogs.",
                        "Clean separation of student and instructor permissions."
                ),
                List.of(
                        new PlanSections.FeatureItem("Structured Course Hub", "Organized modules, lessons, resources, and completion tracking.", "MUST"),
                        new PlanSections.FeatureItem("Adaptive Quiz Engine", "Timed or practice quizzes with instant step-by-step explanations.", "MUST"),
                        new PlanSections.FeatureItem("AI Study Assistant", "Generate flashcards, summaries, and weak-spot drills from notes.", "MUST"),
                        new PlanSections.FeatureItem("Spaced Repetition Queue", "Schedule reviews automatically based on recall confidence.", "SHOULD"),
                        new PlanSections.FeatureItem("Mastery Analytics", "Visual topic heatmaps and weekly streak consistency.", "SHOULD"),
                        new PlanSections.FeatureItem("Collaborative Study Notes", "Share curated decks and revision guides with peers.", "COULD")
                ),
                frontend, backend, database, stackNote,
                "MEDIUM", "6-8 weeks", "1-3 developers",
                List.of("edtech", "learning", "quizzes", "ai-tutor", "spring-boot")
        );
    }

    private PlanSections.StructuredPlan buildEcommercePlan(
            String title, String prompt, String audience, String stackNote, String extraNote,
            List<String> frontend, List<String> backend, List<String> database
    ) {
        return genericStructured(
                title,
                "A modern commerce and order management application for: \"" + summarizePrompt(prompt) + "\". Designed for " + audience + " with fast catalog discovery, reliable cart/checkout workflows, and merchant analytics." + extraNote,
                "Small merchants and niche marketplaces struggle with sluggish storefronts, oversold inventory during peak traffic, and disconnected order fulfillment tools.",
                List.of(
                        "Deliver sub-second catalog browsing and multi-facet filtering.",
                        "Guarantee atomic inventory reservation during order checkout.",
                        "Provide merchants with clear order status workflows and revenue analytics.",
                        "Automate product copy and recommendation tagging with AI."
                ),
                List.of(
                        "Product catalog with variants, pricing, stock counts, and category filters.",
                        "Persistent shopping cart with promo code and tax/shipping calculation.",
                        "Checkout workflow with idempotent order creation and status lifecycle.",
                        "Admin portal for inventory updates, order fulfillment, and KPI metrics.",
                        "AI-assisted product description writer and smart cross-sell tags.",
                        "Customer order history, reviews, and wishlist management."
                ),
                List.of(
                        "Optimistic locking on inventory quantities to prevent overselling.",
                        "Mobile-first responsive product cards and checkout UX.",
                        "SEO-friendly URLs and fast image lazy-loading.",
                        "Secure webhook signature verification for payment providers.",
                        "Graceful fallback if external search or AI APIs are unavailable."
                ),
                List.of(
                        new PlanSections.FeatureItem("Smart Product Catalog", "Faceted search, sorting, variants, and real-time stock badges.", "MUST"),
                        new PlanSections.FeatureItem("Cart & Atomic Checkout", "Reliable cart sync with transactional stock reservation.", "MUST"),
                        new PlanSections.FeatureItem("Order Lifecycle Portal", "Track Pending -> Paid -> Shipped -> Delivered with audit history.", "MUST"),
                        new PlanSections.FeatureItem("Merchant Analytics", "Revenue trends, top SKUs, and low-stock alert banners.", "SHOULD"),
                        new PlanSections.FeatureItem("AI Listing Enhancer", "Auto-draft crisp descriptions and SEO keywords from specs.", "SHOULD"),
                        new PlanSections.FeatureItem("Reviews & Wishlists", "Verified buyer ratings and save-for-later collections.", "COULD")
                ),
                frontend, backend, database, stackNote,
                "HIGH", "8-10 weeks", "2-4 developers",
                List.of("ecommerce", "marketplace", "inventory", "spring-boot", "react")
        );
    }

    private PlanSections.StructuredPlan buildGeneralSaasPlan(
            String title, String prompt, String audience, String stackNote, String extraNote,
            List<String> frontend, List<String> backend, List<String> database
    ) {
        return genericStructured(
                title,
                "A full-stack SaaS web application bringing your concept to life: \"" + summarizePrompt(prompt) + "\". Built for " + audience + ", it combines intuitive workflow automation, clean REST APIs, persistent data modeling, and optional AI acceleration." + extraNote,
                "Teams and individual users rely on disconnected spreadsheets, chat threads, and manual status updates, causing lost context, slow execution, and repeated rework.",
                List.of(
                        "Replace ad-hoc manual workflows with a single structured source of truth.",
                        "Cut onboarding time so new users complete their first key action in under 2 minutes.",
                        "Enable fast CRUD operations, smart filtering, and reliable persistence.",
                        "Integrate configurable AI assistance without coupling core logic to one vendor."
                ),
                List.of(
                        "User workspace onboarding and profile/settings management.",
                        "Full CRUD lifecycle for primary domain entities with validation feedback.",
                        "Interactive dashboard displaying key metrics, recent activity, and status breakdowns.",
                        "Search, multi-facet filtering, and sorting across saved items.",
                        "Pluggable AI generation endpoint supporting Gemini and Claude providers.",
                        "Markdown/JSON export for sharing outputs with teammates."
                ),
                List.of(
                        "Consistent REST error schema with clear HTTP status codes and field validation messages.",
                        "Response latency under 300ms for all local database queries.",
                        "Fully responsive layout tested across desktop, tablet, and mobile breakpoints.",
                        "Externalized environment variables for all database and AI credentials.",
                        "Database schema portability between H2 (local dev) and MySQL (production)."
                ),
                List.of(
                        new PlanSections.FeatureItem("Guided Workspace Setup", "Intuitive input flow turning plain-English ideas into structured items.", "MUST"),
                        new PlanSections.FeatureItem("Executive Dashboard", "Real-time KPI cards, activity timeline, and quick-action launchers.", "MUST"),
                        new PlanSections.FeatureItem("Rich Editor & CRUD", "Create, inspect, edit, version, and delete records cleanly.", "MUST"),
                        new PlanSections.FeatureItem("Multi-Provider AI Layer", "Switch seamlessly between Gemini and Claude via a shared interface.", "SHOULD"),
                        new PlanSections.FeatureItem("Search & Smart Filters", "Instant filtering by status, category, tag, and date.", "SHOULD"),
                        new PlanSections.FeatureItem("One-Click Export", "Download clean Markdown or JSON documentation snapshots.", "COULD")
                ),
                frontend, backend, database, stackNote,
                "MEDIUM", "5-8 weeks", "1-3 developers",
                List.of("saas", "full-stack", "spring-boot", "react", "ai")
        );
    }

    private PlanSections.StructuredPlan genericStructured(
            String title,
            String overview,
            String problemStatement,
            List<String> objectives,
            List<String> frs,
            List<String> nfrs,
            List<PlanSections.FeatureItem> features,
            List<String> frontend,
            List<String> backend,
            List<String> database,
            String stackNote,
            String complexityLevel,
            String estimatedWeeks,
            String teamSize,
            List<String> tags
    ) {
        List<PlanSections.SchemaTable> tables = List.of(
                new PlanSections.SchemaTable("users", "Core user accounts and role assignments", List.of(
                        new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                        new PlanSections.SchemaColumn("full_name", "VARCHAR(120)", "NOT NULL"),
                        new PlanSections.SchemaColumn("email", "VARCHAR(180)", "UNIQUE, NOT NULL"),
                        new PlanSections.SchemaColumn("role", "VARCHAR(32)", "USER|ADMIN"),
                        new PlanSections.SchemaColumn("created_at", "TIMESTAMP", "NOT NULL")
                ), List.of("1:N with workspaces", "1:N with activity_logs")),
                new PlanSections.SchemaTable("workspaces", "Primary domain workspace owned by a user", List.of(
                        new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                        new PlanSections.SchemaColumn("owner_id", "BIGINT", "FOREIGN KEY -> users.id"),
                        new PlanSections.SchemaColumn("name", "VARCHAR(160)", "NOT NULL"),
                        new PlanSections.SchemaColumn("description", "TEXT", "NULLABLE"),
                        new PlanSections.SchemaColumn("status", "VARCHAR(24)", "ACTIVE|ARCHIVED")
                ), List.of("1:N with items", "N:1 with users")),
                new PlanSections.SchemaTable("items", "Structured records managed within each workspace", List.of(
                        new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                        new PlanSections.SchemaColumn("workspace_id", "BIGINT", "FOREIGN KEY -> workspaces.id"),
                        new PlanSections.SchemaColumn("title", "VARCHAR(180)", "NOT NULL"),
                        new PlanSections.SchemaColumn("payload_json", "TEXT", "NOT NULL"),
                        new PlanSections.SchemaColumn("priority", "VARCHAR(20)", "LOW|MEDIUM|HIGH"),
                        new PlanSections.SchemaColumn("updated_at", "TIMESTAMP", "NOT NULL")
                ), List.of("N:1 with workspaces")),
                new PlanSections.SchemaTable("activity_logs", "Audit trail of mutations and AI generations", List.of(
                        new PlanSections.SchemaColumn("id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT"),
                        new PlanSections.SchemaColumn("user_id", "BIGINT", "FOREIGN KEY -> users.id"),
                        new PlanSections.SchemaColumn("action", "VARCHAR(80)", "NOT NULL"),
                        new PlanSections.SchemaColumn("entity_ref", "VARCHAR(80)", "NOT NULL"),
                        new PlanSections.SchemaColumn("created_at", "TIMESTAMP", "NOT NULL")
                ), List.of("N:1 with users"))
        );

        List<PlanSections.ApiEndpointItem> endpoints = List.of(
                new PlanSections.ApiEndpointItem("GET", "/api/v1/health", "Service & database health probe", "None", "{\"status\":\"UP\"}", false),
                new PlanSections.ApiEndpointItem("GET", "/api/v1/dashboard/stats", "Aggregated KPIs and recent activity", "None", "{\"total\":12,\"active\":9}", true),
                new PlanSections.ApiEndpointItem("GET", "/api/v1/workspaces", "List workspaces with optional search & filter", "None", "[{\"id\":1,\"name\":\"Main\"}]", true),
                new PlanSections.ApiEndpointItem("POST", "/api/v1/workspaces", "Create a new workspace", "{\"name\":\"Launch Plan\"}", "{\"id\":2,\"name\":\"Launch Plan\"}", true),
                new PlanSections.ApiEndpointItem("GET", "/api/v1/items/{id}", "Fetch full detail for a specific record", "None", "{\"id\":10,\"title\":\"...\"}", true),
                new PlanSections.ApiEndpointItem("POST", "/api/v1/items", "Create a validated domain record", "{\"workspaceId\":1,\"title\":\"MVP\"}", "{\"id\":11}", true),
                new PlanSections.ApiEndpointItem("PUT", "/api/v1/items/{id}", "Update an existing record", "{\"title\":\"MVP v2\"}", "{\"id\":11,\"title\":\"MVP v2\"}", true),
                new PlanSections.ApiEndpointItem("DELETE", "/api/v1/items/{id}", "Remove a record by ID", "None", "204 No Content", true),
                new PlanSections.ApiEndpointItem("POST", "/api/v1/ai/generate", "Generate structured output via selected AI provider", "{\"prompt\":\"...\",\"provider\":\"GEMINI\"}", "{\"result\":{}}", true)
        );

        List<PlanSections.ArchitectureComponent> components = List.of(
                new PlanSections.ArchitectureComponent("React SPA Client", "Responsive UI, dashboards, forms, and client-side state", "React + Vite"),
                new PlanSections.ArchitectureComponent("REST Controller Layer", "Endpoint routing, CORS, Jakarta validation, and API responses", "Spring Web MVC"),
                new PlanSections.ArchitectureComponent("Service & AI Orchestrator", "Business rules, DTO mapping, and provider strategy routing", "Java 21+ / Spring"),
                new PlanSections.ArchitectureComponent("AI Provider Adapters", "Gemini & Claude REST integrations with JSON normalization", "Java HttpClient"),
                new PlanSections.ArchitectureComponent("Repository & Database", "Portable entity mapping for H2 local dev and MySQL prod", "Spring Data JPA")
        );

        List<String> dataFlow = List.of(
                "User interacts with the React frontend and submits a validated form or prompt.",
                "Vite dev proxy / REST client dispatches JSON to the Spring Boot controller layer.",
                "Service layer applies business logic or routes prompts to the selected AI provider adapter.",
                "Validated results are persisted via Spring Data JPA into H2 (dev) or MySQL (prod).",
                "DTO responses return structured JSON rendered instantaneously across dashboard views."
        );

        List<PlanSections.RoadmapPhase> roadmap = new ArrayList<>();
        roadmap.add(new PlanSections.RoadmapPhase("Phase 1", "Architecture & Setup", "Weeks 1-2", List.of("Spring Boot layered packages & DB config", "React + Vite design system shell", "Core entity models & health endpoint")));
        roadmap.add(new PlanSections.RoadmapPhase("Phase 2", "Core Workflows & CRUD", "Weeks 3-4", List.of("Full REST API with validation & error handler", "Interactive creation, edit, and delete views", "Search, filtering, and dashboard KPIs")));
        roadmap.add(new PlanSections.RoadmapPhase("Phase 3", "AI Integration & Testing", "Weeks 5-6", List.of("Gemini & Claude provider adapters", "Structured JSON parsing & edge-case tests", "Responsive mobile polish & empty states")));
        roadmap.add(new PlanSections.RoadmapPhase("Phase 4", "Production Readiness", "Week 7", List.of("MySQL profile verification", "Export & documentation polish", "CI build checks & demo walkthrough")));

        List<String> risks = List.of(
                "AI response format drift -> Enforce strict JSON system instructions and resilient server-side parsing.",
                "Scope creep before MVP -> Lock MUST-priority features for Phase 1-2 and defer COULD items.",
                "API key exposure -> Keep all secrets strictly in backend environment variables."
        );

        return new PlanSections.StructuredPlan(
                title, overview, problemStatement, objectives, frs, nfrs, features,
                new PlanSections.TechStackSpec(
                        frontend, backend, database,
                        List.of("Google Gemini API", "Anthropic Claude API", "JSON Schema Parser"),
                        List.of("Docker", "GitHub Actions", "Cloud App Hosting", "MySQL 8"),
                        stackNote
                ),
                tables, endpoints,
                new PlanSections.ArchitectureSpec(
                        "Clean layered architecture separating presentation, REST controllers, domain services, pluggable AI clients, and portable JPA persistence.",
                        "Layered Modular Monolith",
                        components, dataFlow,
                        "Deploy as a containerized Spring Boot JAR + static Vite production bundle behind HTTPS with environment-injected secrets."
                ),
                roadmap,
                new PlanSections.ComplexitySpec(
                        complexityLevel, estimatedWeeks, teamSize,
                        "Balances clean full-stack architecture, real AI integration, and polished UX without unnecessary distributed-system overhead.",
                        risks
                ),
                tags
        );
    }

    private String summarizePrompt(String prompt) {
        String clean = prompt.trim().replaceAll("\\s+", " ");
        return clean.length() <= 140 ? clean : clean.substring(0, 137) + "...";
    }
}
