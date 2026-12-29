<div align="center">

<img src="https://managely.online/brand/managely-mark.svg" width="84" alt="Managely logo" />

# Managely: system design, decisions and build notes

**Run your client work from one place: clients, projects, tasks, documents, automations, and an AI assistant that reads all of it.**

<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg" height="34" alt="Next.js" title="Next.js 16" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" height="34" alt="React" title="React 19" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" height="34" alt="TypeScript" title="TypeScript" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" height="34" alt="Tailwind CSS" title="Tailwind CSS v4" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prisma/prisma-original.svg" height="34" alt="Prisma" title="Prisma 7" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg" height="34" alt="PostgreSQL" title="PostgreSQL + pgvector" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg" height="34" alt="Supabase" title="Supabase (database)" />&nbsp;&nbsp;
<img src="https://github.com/nextauthjs.png?size=96" height="34" alt="Auth.js" title="Auth.js v5" />&nbsp;&nbsp;
<img src="https://github.com/inngest.png?size=96" height="34" alt="Inngest" title="Inngest" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cloudflare/cloudflare-original.svg" height="34" alt="Cloudflare R2" title="Cloudflare R2" />&nbsp;&nbsp;
<img src="https://github.com/openai.png?size=96" height="34" alt="OpenAI" title="OpenAI" />&nbsp;&nbsp;
<img src="https://github.com/resend.png?size=96" height="34" alt="Resend" title="Resend" />&nbsp;&nbsp;
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg" height="34" alt="Vercel" title="Vercel" />

</div>

---

This document has three parts:

1. **[System design](#part-1-system-design)**: how Managely is put together, from the browser to the database.
2. **[Architectural decisions](#part-2-architectural-decisions)**: the choices I made, what I compared them with, and why.
3. **[How I built Managely](#part-3-how-i-built-managely)**: the build story, developer to developer, with the problems I hit and how I solved them.

The full system diagram lives in **[`system-design.mmd`](./system-design.mmd)**. It needs Mermaid 11.3 or later, because it uses image nodes for the logos. Open it at [mermaid.live](https://mermaid.live), with the Mermaid CLI (`npx @mermaid-js/mermaid-cli -i docs/system-design.mmd -o system-design.svg`), or in a VS Code Mermaid preview. The smaller diagrams in this file render on GitHub.

**Related docs:** `devStructure.md` maps the UI code (routes, components, tokens). `description.md` is the original UI specification. It calls the product "OpsPilot"; the product was later named BizPilot and is now Managely.

---

## Contents

- [Part 1: System design](#part-1-system-design)
  - [1. What Managely is](#1-what-managely-is)
  - [2. Architecture at a glance](#2-architecture-at-a-glance)
  - [3. The stack](#3-the-stack)
  - [4. How a request flows](#4-how-a-request-flows)
  - [5. Multi-tenancy and the data model](#5-multi-tenancy-and-the-data-model)
  - [6. Authentication and authorisation](#6-authentication-and-authorisation)
  - [7. Documents: storage and uploads](#7-documents-storage-and-uploads)
  - [8. Background jobs and automations](#8-background-jobs-and-automations)
  - [9. Managely AI](#9-managely-ai)
  - [10. Email](#10-email)
  - [11. The front end](#11-the-front-end)
  - [12. Deployment and environments](#12-deployment-and-environments)
  - [13. What isn't built yet](#13-what-isnt-built-yet)
- [Part 2: Architectural decisions](#part-2-architectural-decisions)
- [Part 3: How I built Managely](#part-3-how-i-built-managely)

---

# Part 1: System design

## 1. What Managely is

Managely is a multi-tenant SaaS for businesses that do client work: agencies, consultancies, IT firms and other professional-services businesses. The business that signs up is an **organisation**. Its staff are **team members** with roles. Its customers are **clients**, and people at those clients can be invited into a **client portal** that shows only their own work.

```text
Organisation (the tenant)
├── Team members ─ owner · admin · manager · member
├── Clients
│   ├── Contacts ─ can be invited to the client portal
│   └── Projects
│       ├── Tasks (keys like CP-12, board, list and calendar views)
│       ├── Milestones
│       └── Documents ─ stored in R2, indexed for AI search
├── Automations ─ "when X happens, if Y, do Z"
├── Managely AI ─ chat grounded in workspace data and documents
└── Activity, search, reports, settings
```

There are five surfaces, all served by **one Next.js app**:

| Surface | Routes | Who | Data |
|---|---|---|---|
| 🌐 Marketing site | `/`, `/pricing`, `/security`, `/docs` … | Anyone | Static |
| 🧪 Demo workspace | `/demo/u/*` | Anyone | Typed mock fixtures, no backend calls |
| 🗂️ Product app | `/u/*` | Team members | Real, scoped to their organisation |
| 🤝 Client portal | `/portal/*` | Invited client contacts | Real, scoped to one client |
| 🛠️ Platform admin | `/admin/*` | Platform staff | Interface built, data not wired yet |

## 2. Architecture at a glance

Managely is a **modular monolith**. A single Next.js 16 app on Vercel renders the pages, handles every write, streams AI replies and runs the background job functions. All state lives in managed services: Postgres for data and vectors, R2 for files, Inngest for durable jobs, OpenAI for language and embeddings, and Resend for email.

```mermaid
flowchart LR
    U(["👥 Browser"]) --> V["▲ Vercel"]
    V --> N["⚡ Next.js 16 app<br/>pages · Server Actions · /api/chat · /api/inngest"]
    N --> G["🧱 Guards + DAL<br/>every query scoped by orgId"]
    G --> P[("🐘 Postgres + pgvector<br/>Supabase")]
    G -- "signed URLs" --> R2[("☁️ Cloudflare R2")]
    U -. "uploads straight to R2" .-> R2
    G -- "domain events" --> I["⏱️ Inngest"]
    I -- "runs steps via /api/inngest" --> N
    N -- "chat + embeddings" --> O["🤖 OpenAI"]
    N -- "email" --> E["✉️ Resend"]

    classDef svc fill:#F4FAF6,stroke:#2E9D62,color:#0B2440
    classDef app fill:#EAF2FF,stroke:#2F6FD6,color:#0B2440
    class P,R2,I,O,E svc
    class N,G app
```

For the detailed version, with every entry point, guard and job function and the real logos, open [`system-design.mmd`](./system-design.mmd).

### Code map (server side)

| Folder | Responsibility |
|---|---|
| `auth.ts` | Auth.js config: providers, JWT callbacks, active organisation |
| `src/server/auth/` | `session.ts` (guards), `permissions.ts` (role × action matrix), `otp.tsx` (email codes) |
| `src/server/dal/` | **Data Access Layer.** The only code that queries the database for a user request |
| `src/actions/` | Server Actions: parse input with zod, call the DAL, revalidate, return `{ error }` or data |
| `src/server/internal/` | Database helpers for jobs (no session): automation loaders and executors, document indexing |
| `src/server/jobs/` | The Inngest client and every job function |
| `src/server/ai/` | OpenAI client, prompt, tools, text extraction, chunking, embeddings, vector search |
| `src/server/storage.ts` | R2: presign upload and download, head, get bytes, delete |
| `src/server/email/` + `src/emails/` | `sendEmail()` over Resend, and the React Email templates |
| `src/app/api/` | `auth/[...nextauth]`, `chat` (AI stream), `inngest` (job endpoint) |
| `prisma/` | Schema, 50+ migrations, seed script |

## 3. The stack

| Layer | Choice | Why this one |
|---|---|---|
| Framework | **Next.js 16** (App Router, Turbopack), **React 19**, TypeScript | Server Components read data while rendering, and Server Actions handle writes, so there's no separate API to build and secure twice |
| Database | **PostgreSQL on Supabase**, used only as a database | Managed Postgres with a connection pooler and the `pgvector` extension. I don't use Supabase Auth or its client SDK |
| ORM | **Prisma 7** with `@prisma/adapter-pg` | Typed queries, migrations as reviewable SQL files, and the driver-adapter model Prisma 7 requires. The generated client lives in `src/app/generated/prisma` |
| Vectors | **pgvector**, HNSW index with cosine distance | Embeddings sit next to the rows they describe, so permissions and joins are plain SQL. No second datastore to keep in sync |
| Auth | **Auth.js v5**: JWT sessions, `PrismaAdapter`, Google + email/password with an emailed code | Library-backed sessions and OAuth, with my own two-step email flow on the Credentials provider |
| Files | **Cloudflare R2** through the S3 SDK | S3-compatible, no egress fees, private bucket with signed URLs |
| Jobs | **Inngest v4** | Event-driven durable steps with retries, fan-out and crons that run on serverless, with no worker process or Redis to host |
| AI | **OpenAI**: Responses API with function tools, `text-embedding-3-small` (1536 dimensions) | One provider for both chat and embeddings |
| Email | **Resend** + **React Email** | Templates are React components, and Resend supports idempotency keys |
| Validation | **zod 4** | One schema for form input, action input, AI tool arguments and stored automation rules |
| UI | Tailwind CSS v4, Base UI (shadcn `base-nova`), `motion`, `@dnd-kit`, React Flow (`@xyflow/react`), `recharts`, `next-themes` | See [§11](#11-the-front-end) |
| Hosting | **Vercel** | Native Next.js support: trusted host, function durations and streaming work without adapters |

## 4. How a request flows

Every read and write goes through the same three layers: an **entry point** (a page, an action or a route), a **guard** that reads the session, and the **DAL**, which scopes every query to the caller's organisation.

```mermaid
sequenceDiagram
    autonumber
    actor B as 🌐 Browser
    participant P as 📄 Page (Server Component)
    participant A as ✍️ Server Action
    participant G as 🧱 requireMembership()
    participant D as 🗃️ DAL
    participant DB as 🐘 Postgres

    Note over B,DB: Reading
    B->>P: GET /u/projects
    P->>D: listProjects()
    D->>G: who is this?
    G-->>D: { userId, activeOrgId, role, kind }
    D->>DB: findMany where orgId = activeOrgId
    DB-->>D: rows
    D-->>P: UI-shaped objects
    P-->>B: streamed HTML + RSC payload

    Note over B,DB: Writing
    B->>A: createProject(formData)
    A->>A: zod.safeParse(input)
    A->>D: createProject(data)
    D->>G: session + assertCan(role, "project:create")
    D->>DB: verify client belongs to org, then create (orgId from session)
    D-->>A: row or { error }
    A->>A: revalidatePath()
    A-->>B: { ok } or { error } → toast
```

The rules that keep this safe:

- **The organisation always comes from the session, never from the browser.** IDs from the browser are only used in `where` clauses, where a wrong ID can only match fewer rows. They never go into `data`, where they would change the row.
- **Guards run once per request.** They're wrapped in React `cache()`, so a page calling ten DAL functions reads the session once.
- **Actions return values, not exceptions.** Known errors (`ForbiddenError`, validation) become `{ error }`. Unknown errors are logged on the server and replaced with a generic message, and Next's own control-flow errors are rethrown with `unstable_rethrow`.

## 5. Multi-tenancy and the data model

Managely uses a **shared database and shared schema**. Every tenant-owned table has an `orgId` column, and the DAL filters on it in every query. `orgId` is deliberately copied onto child tables (tasks, documents, chunks, runs) so each query can filter on it directly, without joining up to the project.

```mermaid
erDiagram
    Organization ||--o{ Membership : has
    User ||--o{ Membership : "belongs via"
    Organization ||--o{ Invitation : sends
    Organization ||--o{ Client : manages
    Client ||--o{ Contact : has
    Client ||--o{ Project : owns
    Project ||--o{ Task : contains
    Project ||--o{ Milestone : tracks
    Project ||--o{ DocumentItem : stores
    DocumentItem ||--o{ DocumentChunk : "is split into"
    Organization ||--o{ Automation : configures
    Automation ||--o{ AutomationRun : records
    User ||--o{ AIConversation : starts
    AIConversation ||--o{ AIMessage : contains

    Membership {
        enum role "owner | admin | manager | member"
        enum kind "internal | client"
        string clientId "set for client contacts"
        enum status "active | inactive"
    }
    Task {
        string key "CP-12, unique per project"
        datetime overdueFlaggedAt "set once by the hourly job"
    }
    DocumentItem {
        string key "R2 path: orgId/docId/v1/name"
        enum status "uploading > processing > indexing > ready | failed"
        bool clientVisible
    }
    DocumentChunk {
        string orgId "copied for filtering"
        int page
        vector embedding "vector(1536), HNSW cosine"
    }
    AutomationRun {
        string eventId "unique with automationId"
        json steps "the run log shown in the UI"
    }
```

Things worth knowing about the schema:

- **A membership joins a user to an organisation.** Its `kind` separates staff (`internal`) from client contacts (`client`, with a `clientId`). One user can belong to several organisations, and the JWT carries the active one.
- **Task keys** (`CP-12`) come from `Project.keyPrefix` plus a `taskSeq` counter that is incremented inside the create transaction. `@@unique([projectId, key])` turns any race into an error instead of a silent duplicate.
- **`DocumentChunk.embedding`** is `Unsupported("vector(1536)")` in Prisma, so it's read and written with `$queryRaw`/`$executeRaw`. Its HNSW index exists only in migration SQL (see [Part 3](#2-prisma-migrations-quietly-dropped-the-vector-index)).
- **`AutomationRun @@unique([automationId, eventId])`** is the idempotency key that makes job retries safe.
- **Connections:** the app uses `DATABASE_URL`, which goes through Supabase's transaction pooler (port 6543) because serverless functions open many short connections. Migrations and the seed script use `DIRECT_URL`. The Prisma client is a `globalThis` singleton in development, so hot reload doesn't leak connections.

## 6. Authentication and authorisation

### Sign-in

Auth.js v5 issues a **JWT session cookie**. `PrismaAdapter` stores users and linked OAuth accounts. There are two ways in:

- **Google**, through OAuth.
- **Email + password + a 6-digit code**, built on the Credentials provider. The password is checked first, then a code is emailed, and the session is created only once the code is verified.

```mermaid
sequenceDiagram
    autonumber
    actor U as 🧑‍💼 User
    participant L as 🔐 Login action
    participant DB as 🐘 Postgres
    participant M as ✉️ Resend
    participant V as 🔢 Verify page
    participant AJ as 🛡️ Auth.js

    U->>L: email + password
    L->>DB: find user, bcrypt.compare
    L->>L: generate code, HMAC-SHA256 with OTP_SECRET
    L->>DB: upsert otpObject (hash, expires in 2 min)
    L-->>U: httpOnly cookie "otp-hash" (15 min)
    L->>M: send the code email
    L-->>U: redirect → /login/verifytoken
    U->>V: enters the code
    V->>AJ: signIn("credentials", { otp })
    AJ->>AJ: verify HMAC (timing-safe) against the cookie, check expiry
    AJ->>DB: load user, delete the used code
    AJ-->>U: session cookie (JWT) → /u/dashboard
```

- Only a **hash** of the code is stored and put in the cookie. The plain code exists only in the email.
- An Inngest cron deletes stale codes every night.

### The JWT carries the active organisation

The `jwt` callback adds `activeOrgId`, `role` and `kind` from the user's membership. It reloads them on sign-in, when the user switches organisation (`update()`), or when they're more than **5 minutes** old. That way a revoked membership or a role change takes effect within minutes, without a database read on every request. For sensitive writes, `requireFreshMembership()` reads the membership from the database every time.

### Guards and permissions

| Guard | Used by | Does |
|---|---|---|
| `requireMembership()` | Every internal DAL function | Redirects to sign-in or onboarding; sends `kind: "client"` users to `/portal` |
| `requireClientViewer()` | Portal DAL | Requires `kind: "client"`, loads the one `clientId` they belong to; every portal query filters by it |
| `requireMembershipOrNull()` | Route handlers (`/api/chat`) | Returns `null` so the route can answer 401 instead of redirecting |
| `requireFreshMembership()` | Sensitive writes | Re-reads role and status from the database |

Permissions are one typed matrix (`src/server/auth/permissions.ts`) of **action → allowed roles**, for example `"documents:delete": ["owner","admin","manager"]`. `assertCan(role, action)` throws `ForbiddenError`. The UI reads the same matrix to hide what a role can't do, but the server check is the one that counts.

## 7. Documents: storage and uploads

Files never pass through the app's servers. The browser uploads directly to R2 with a short-lived signed URL, and the server checks the result before accepting it.

```mermaid
sequenceDiagram
    autonumber
    actor B as 🌐 Browser
    participant S as ✍️ Server Actions + DAL
    participant DB as 🐘 Postgres
    participant R2 as ☁️ Cloudflare R2
    participant I as ⏱️ Inngest

    B->>S: requestUpload(name, type, size, projectId)
    S->>S: role check + caller can access the project + type/size allow-list
    S->>DB: DocumentItem status "uploading", key orgId/docId/v1/name
    S->>R2: presign PUT (5 min, Content-Type pinned)
    S-->>B: { documentId, url }
    B->>R2: PUT file bytes (progress bar)
    B->>S: completeUpload(documentId)
    S->>R2: HEAD object: real size + type
    alt missing or not allowed
        S->>R2: delete object
        S->>DB: delete row
        S-->>B: { error }
    else ok
        S->>DB: status "processing" (PDF/DOCX) or "ready"
        S->>I: send "document/uploaded"
        S-->>B: { ok }
    end
```

- **Downloads and previews** use signed GET URLs that last **60 seconds**, with a `Content-Disposition` that's safe for any filename. The bucket has no public access.
- **Abandoned uploads** (tab closed mid-upload) are removed by an hourly cron. Anything still `uploading` after an hour is deleted, the object first and then the row, so a failed delete can be retried.
- **Allowed types:** PDF, Word, Excel/CSV, plain text, JPEG/PNG/WebP, up to 50 MB.

Document status as the user sees it:

```mermaid
stateDiagram-v2
    direction LR
    [*] --> uploading: requestUpload
    uploading --> [*]: HEAD failed, or abandoned > 1h
    uploading --> processing: completeUpload (PDF / DOCX)
    uploading --> ready: completeUpload (other types)
    processing --> indexing: index job starts
    indexing --> ready: chunks embedded (indexed = true)
    indexing --> failed: retries exhausted
    failed --> [*]
    ready --> [*]
```

## 8. Background jobs and automations

Anything slow, retryable or scheduled runs in **Inngest**. The app sends events after the database write commits. Inngest then calls back into `/api/inngest` to run each step, saves each step's result and retries the steps that fail.

| Function | Trigger | Does |
|---|---|---|
| `index-document` | `document/uploaded` | Extract text → chunk → embed → save vectors (see [§9](#9-managely-ai)). Up to 2 at a time per organisation, 3 retries, marks the document `failed` when retries run out |
| `automation-dispatcher` | `client/created`, `project/created`, `task/completed`, `task/overdue`, `document/uploaded` | Finds the organisation's active automations for that trigger and fans out one `automation/run` event per match |
| `automation-runner` | `automation/run` | Runs one automation once: claim → reload → check conditions → run each action as its own step → write the run log |
| `assignee-email-dispatch` | `task/assigned` | Emails the new assignee, unless they assigned themselves or the task has since moved on |
| `flag-overdue-tasks` | Hourly cron | Flags tasks that just went overdue and sends `task/overdue` once per task |
| `cleanup-stale-uploads` | Hourly cron | Deletes abandoned uploads |
| `cleanup-otp` | Daily cron | Deletes expired sign-in codes |

### The automation pipeline

```mermaid
flowchart TB
    W["✍️ DAL write commits<br/>e.g. task marked done"] --> E["📨 event task/completed<br/>{ orgId, taskId, actorId, source }"]
    E --> D{"🔁 source = automation?"}
    D -- "yes: loop guard" --> X["⛔ ignore"]
    D -- no --> F["🔎 find active automations<br/>for this org + trigger"]
    F --> FO["📤 fan out: one automation/run<br/>per match, carrying the source event id"]
    FO --> R1["🧾 open run<br/>unique(automationId, eventId)"]
    R1 -- "already exists" --> DUP["⏭️ duplicate delivery, exit"]
    R1 --> RL["📥 reload the rule + the record<br/>(as they are now, not as in the event)"]
    RL --> C{"✅ conditions match?"}
    C -- no --> SK["📝 run = skipped + reason"]
    C -- yes --> A1["⚙️ action 1 · own retried step<br/>idempotency key per action"]
    A1 --> A2["⚙️ action 2 …"]
    A2 --> OK["📝 run = success + step log"]
    A1 -. "retries used up" .-> FL["📝 run = failed<br/>remaining steps pending"]

    classDef guard fill:#FFF3CF,stroke:#C9A227,color:#0B2440
    classDef good fill:#EEF7F1,stroke:#2E9D62,color:#0B2440
    classDef bad fill:#FDECEC,stroke:#D64545,color:#0B2440
    class D,R1,C guard
    class OK good
    class X,DUP,FL,SK bad
```

The four rules that make jobs safe:

1. **Delivery is at least once.** The run row is claimed first. A unique-constraint error (P2002) means "already ran", so the job exits.
2. **Payloads carry IDs, not data.** The runner re-reads the rule and the record, because they may have changed or been deleted since the event.
3. **Every side effect is idempotent.** Each action is its own `step.run` (never repeated once it succeeds) with its own idempotency key.
4. **Events from automations are tagged `source: "automation"`.** The dispatcher ignores them, so automations can't trigger each other in an endless loop.

The overdue cron uses one `updateManyAndReturn` statement to flag tasks and return them. If two cron runs overlap, they can't claim the same task. Changing a task's due date clears the flag.

Rules are stored as JSON (`trigger`, `conditions[]`, `actions[]`) and validated with zod both when saved and when run. The visual builder (React Flow) is only an editor for that JSON.

## 9. Managely AI

### Grounded chat with tools

`POST /api/chat` streams **newline-delimited JSON** (`text`, `tool`, `done` and `error` events) to the chat UI. The model never receives raw database access. It gets a small set of **function tools**, and each tool calls an existing DAL function, so the caller's organisation and permissions apply automatically.

```mermaid
sequenceDiagram
    autonumber
    actor B as 💬 Chat UI
    participant C as ⚡ /api/chat
    participant O as 🤖 OpenAI Responses API
    participant T as 🧰 Tools → DAL
    participant DB as 🐘 Postgres + pgvector

    B->>C: { conversationId, text }
    C->>C: session guard, load history, save the user message
    loop up to 8 rounds
        C->>O: instructions + scope line + history + tools (stream)
        O-->>C: text deltas
        C-->>B: {"type":"text","delta":…}
        O-->>C: function_call(s)
        C-->>B: {"type":"tool","name":"search_documents"}
        C->>T: runTool(name, args, ctx from the session)
        T->>DB: scoped query / vector search
        T-->>C: JSON result
    end
    C->>C: save the assistant message (done · stopped · error)
    C-->>B: {"type":"done","messageId":…}
```

| Tool | Answers questions like |
|---|---|
| `list_tasks` | "What's overdue for Ada?" "What's due this week on Atlas?" |
| `list_members` | Turns a person's name into an ID (asks if several match) |
| `list_projects`, `get_project` | Status, health, deadlines, budget |
| `list_clients` | All clients, or one client's status, health, contacts and open work when given an ID |
| `search_documents` | "What does the contract say about payment terms?" |

- **`ToolCtx` (organisation, role, scope) is built from the session and the conversation, never from the model's arguments.** A prompt-injected document can't widen what the tools can see.
- A **scope line** tells the model what the user is looking at ("project Atlas (id …)"), so "summarise this" works from any page.
- The system prompt is strict: answer only from tool results, never invent records, name the document and page when quoting.
- If the user presses Stop, the request's abort signal cancels the OpenAI stream and the partial reply is saved as `stopped`. `maxDuration = 60` gives tool loops room to finish.
- Conversations are private to each user and can be scoped to the workspace, a client, a project or a document.

### Retrieval over documents (RAG)

```mermaid
flowchart LR
    subgraph Index["📥 Indexing (Inngest job)"]
        direction LR
        F["📄 PDF / DOCX<br/>from R2"] --> X["🔤 extract text<br/>unpdf (per page) · mammoth"]
        X --> CH["✂️ chunk<br/>3,200 chars, 400 overlap<br/>max 400 chunks"]
        CH --> EM["🧮 embed<br/>text-embedding-3-small<br/>batches of 100"]
        EM --> SV[("🐘 DocumentChunk<br/>vector(1536)")]
    end
    subgraph Query["🔎 Answering (chat tool)"]
        direction LR
        Q["❓ question"] --> QE["🧮 embed question"]
        QE --> KNN["📐 ORDER BY embedding <=> q<br/>WHERE orgId [+ doc/project/client]<br/>LIMIT 6 · HNSW index"]
        KNN --> A["💬 answer citing<br/>document + page"]
    end
    SV -.-> KNN
```

- Extraction, chunking and embedding are separate durable steps, so a failed OpenAI call retries without downloading the file again. Re-indexing replaces a document's chunks inside one transaction.
- The search query orders by the raw `<=>` expression, not by the `score` alias, so Postgres uses the HNSW index.
- Chunks carry `orgId`, `clientId` and `projectId`, so a search can be scoped to one document, project or client with a fixed SQL fragment. Column names can't be query parameters, so there's one fragment per scope.

## 10. Email

`sendEmail()` wraps Resend.

- **Without an API key** (local development), it logs the subject and recipient instead of sending.
- **`EMAIL_DEV_TO`** redirects every email to one inbox during development.
- **Callers that may retry pass an idempotency key**, for example the task-assigned email keyed on the Inngest event ID.

The templates are React Email components that share one `EmailLayout`:

- a hosted PNG logo (email clients block SVG)
- a tinted header band and the app's button style
- Poppins loaded where the email client supports web fonts
- for sign-in codes, the code shown as separate digit boxes

The templates are: sign-in code, team and portal invites, task assigned, and the automation "notify" action.

## 11. The front end

- **Server-first.** Pages are Server Components that call the DAL and pass typed props down. Client Components handle interaction only: boards, drawers, the chat stream, the automation canvas. I don't copy server data into a client store, so there's only one source of truth.
- **Shared types.** `src/types` defines the shapes the UI expects. The DAL maps Prisma rows to those shapes (`toDocument`, `toClient`, …), so a schema change shows up as a type error in one mapping function instead of in many components.
- **The demo is the same UI on fixtures.** `/demo/u/*` renders the same page components with data from `src/lib/mock/*`. Links are rewritten with `withBase()`, and writes are blocked on the client with a friendly note. It needs no account and no backend, and it's marked `noindex`.
- **Design system.** Tailwind v4 tokens in `globals.css`, Base UI primitives (shadcn `base-nova`), Poppins for headings, and Instrument Sans for body text. Each area has its own colour (Projects blue, Clients purple, Tasks tangerine, Documents red, Automations green, AI gold), and gold is reserved for AI.
- **Interaction.** `@dnd-kit` boards with mouse, touch (160 ms hold) and keyboard sensors, plus edge auto-scroll; `motion` animations that respect reduced motion; a React Flow automation builder; `recharts` charts on Reports only.
- **Mobile.** A `KeyboardInset` component watches `visualViewport`, sets `--app-h` and a `data-keyboard` attribute on `<html>`, and a Tailwind `keyboard:` variant hides the tab bar and closes the gap above the on-screen keyboard. Boards snap column by column, and snapping turns off while a card is being dragged.
- **Link previews.** `opengraph-image.tsx` builds the 1200×630 card at build time. `pageMeta()` (`src/lib/seo.ts`) gives each public page its own title, description and canonical URL, and re-adds the image. See [Part 3](#14-link-previews-showed-the-homepage-for-every-page).

## 12. Deployment and environments

```mermaid
flowchart LR
    Dev["💻 Local<br/>next dev · Inngest dev server<br/>emails to EMAIL_DEV_TO"] -- "git push main" --> GH["🐙 GitHub"]
    GH --> VB["▲ Vercel build<br/>prisma generate → next build"]
    VB --> Prod["🌍 managely.online"]
    Prod <--> IC["⏱️ Inngest Cloud<br/>signing + event keys"]
    Prod --> SB[("Supabase · R2 · OpenAI · Resend")]
```

- **Build:** `prisma generate --config prisma7.config.ts && next build`. The generated client is gitignored, so every build generates it.
- **Migrations** are created locally with `prisma migrate dev --create-only`, reviewed, and applied with `migrate deploy`.
- **Production environment variables (names only):**
  - App and auth: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_ID`/`SECRET`, `OTP_SECRET`, `APP_URL`
  - Email and AI: `RESEND_API_KEY`, `EMAIL_FROM`, `OPENAI_API_KEY`
  - Storage: the `R2_*` keys
  - Jobs: `INNGEST_SIGNING_KEY`, `INNGEST_EVENT_KEY`
  - **Never in production:** `INNGEST_DEV` and `EMAIL_DEV_TO`
- **Separate resources per environment:** one R2 bucket and one database per environment, so a development bug can't touch production data. The seed script refuses to run unless the database username matches `SEED_ALLOWED_DB_USER`.

## 13. What isn't built yet

The UI exists for all of these, but they still show sample data or nothing:

| Area | State |
|---|---|
| Billing (plans, usage, invoices) | UI only. Planned: Stripe Checkout and the Customer Portal, plus webhooks |
| Notifications | No backend yet. Real accounts see an empty list; the demo shows samples |
| Reports | Charts run on fixtures |
| Settings: sessions, security events, integrations, AI credits | Fixtures |
| AI proposed actions and usage metering | Tables exist (`AIProposedAction`, `UsageMeterData`); approve/apply and metering are not wired |
| Platform admin | UI only, not gated by real data yet |
| Tests and CI | Not yet: type checks, lint and browser checks so far |

Open bugs at the time of writing:

- **Google sign-in for unlinked accounts** fails. The `signIn` callback looks the user up by `user.id`, which is the Google profile ID until the account is linked. The fix is to look the user up by email.
- **The invite redirect after login** is missing its leading `/`.

---

# Part 2: Architectural decisions

Each decision below lists what I compared it with and why I chose it. The trade-off column is what I gave up.

| # | Decision | Alternatives considered | Why | Trade-off |
|---|---|---|---|---|
| 1 | **One Next.js app (modular monolith)** | Separate API service, or microservices | One deploy, one type system from database to button, no network hop between UI and API. Boundaries are enforced in folders (`dal`, `actions`, `jobs`, `ai`) instead | Everything scales together; long CPU work must go to jobs |
| 2 | **Server Components read through a DAL; Server Actions write** | Route handlers + client fetching; TanStack Query everywhere; tRPC | No second API surface to secure, no request waterfalls, and the permission check sits where the data is read. Route handlers are kept for outside callers only: Auth.js, Inngest and the streaming chat | Live data needs polling or revalidation instead of a client cache |
| 3 | **Shared schema with `orgId` on every row**, enforced in the DAL | Database per tenant; schema per tenant; Postgres row-level security | The cheapest to run and migrate, and cross-tenant admin queries are trivial. Database-per-tenant (with a control-plane database and per-tenant clients) was discussed and rejected as early overkill | Isolation depends on DAL discipline: one missing filter is a leak. RLS remains an option for defence in depth |
| 4 | **Auth.js v5 with JWT sessions** | Better Auth, Clerk, Supabase Auth; database sessions | Free and self-hosted, so I own the flow (password + emailed code). JWT avoids a session lookup per request | Revocation is delayed: membership claims refresh every 5 minutes, and sensitive writes re-check the database |
| 5 | **Active organisation and role inside the JWT** | Look up the membership on every request | Fast guards with no database hit; switching organisation is a session `update()` | Up to 5 minutes of stale role data (mitigated by `requireFreshMembership`) |
| 6 | **One permission matrix (action → roles)** | Checks scattered through the code; a policy engine | Reviewable in one file, typed action names, shared by server and UI | Not attribute-based (no "own tasks only" rules yet) |
| 7 | **Supabase only as Postgres** | Full Supabase (Auth, Storage, client SDK) | Keeps the data layer portable and the security model in one place (my DAL), rather than split between my code and RLS policies | I don't use Supabase realtime or storage |
| 8 | **Prisma 7 with a driver adapter** | Drizzle, Kysely, raw `pg` | Typed queries, a migration history and studio tools. Raw SQL is used only where needed (vectors) | `Unsupported` types and indexes Prisma can't describe need hand-edited migrations |
| 9 | **pgvector inside Postgres** | Pinecone, Weaviate, a separate vector database | One store, so vector rows are deleted with their document (cascade), filtered by `orgId` in the same SQL, and backed up together | Tuning and scale limits of a single Postgres |
| 10 | **Direct-to-R2 uploads with signed URLs** | Upload through the app server; Supabase Storage; S3 | Serverless functions have request-size and time limits, and streaming 50 MB through them is wasteful. R2 has no egress fees | Two-phase upload (request, then complete) and a cleanup job for abandoned uploads |
| 11 | **Inngest for jobs** | Trigger.dev; pg-boss/Graphile Worker; BullMQ + Redis; Vercel Cron; `after()` | Durable steps, retries, fan-out, concurrency keys and crons with no worker or Redis to run, and it fits serverless | Another vendor; at-least-once delivery means every step must be idempotent |
| 12 | **Domain events sent after commit, carrying IDs** | Transactional outbox; sending inside the transaction | Simple, and jobs re-read fresh data. Sending inside the transaction could announce writes that later roll back | A crash between commit and send loses the event. An outbox table is the upgrade path |
| 13 | **Linear automation rules (trigger → conditions → actions) stored as JSON** | Free-form graph execution of the React Flow canvas | Predictable runs and a readable step log, validated with zod. The canvas is only an editor | No branching or loops in automations yet |
| 14 | **OpenAI for chat and embeddings** | Anthropic + Voyage; open-source models | One provider and SDK covers both, and the Responses API supports streaming function calls | Vendor lock-in for embeddings: changing models means re-indexing |
| 15 | **Tools over the DAL instead of text-to-SQL** | Let the model write SQL; dump context into the prompt | The model can only do what a signed-in user could do, with the same tenancy and role checks | Each new question type may need a new tool |
| 16 | **NDJSON over a plain `Response` stream** | Server-Sent Events; WebSockets; an AI SDK | Works with `fetch` and a stream reader, carries typed events (`text`, `tool`, `done`, `error`), no extra dependency | I handle reconnection and partial saves myself |
| 17 | **Resend + React Email** | Postmark, SES, Nodemailer | Templates are components, idempotency keys are built in, easy domain setup | Paid at volume |
| 18 | **UI first, against typed fixtures** | Build the backend first | The product could be designed, demoed and tested before the backend existed, and the fixtures became the public demo | Every mock shape had to be reconciled with the real schema later |
| 19 | **Vercel hosting** | Netlify; Cloudflare Workers (OpenNext) | Native Next 16 support: trusted host, streaming and function durations work as-is. Netlify worked but needed workarounds; Cloudflare needed an adapter and has CPU limits | Hobby-plan terms limit commercial use; plan for Pro at launch |

---

# Part 3: How I built Managely

*Developer to developer: what I did, in what order, what broke, and what I'd tell you before you start something similar.*

## The timeline

```mermaid
timeline
    title Building Managely (2026)
    section Interface first
        Sep – Oct : Next.js app created : UI passes 1–3 from the spec, every screen on typed mock data
    section Foundations
        Nov : Prisma schema + migrations : Auth.js v5 with Google, email code and password : Guards + DAL (B0) and seed script (B1)
    section Core product
        Early Dec : Clients as the reference slice (B2) : Projects, tasks, team, activity, search (B3–B8)
    section Platform
        Mid Dec : Email (C1) · background jobs (C2) : Document storage on R2 (C3) : Automations engine (C4)
        Late Dec : Managely AI with document search (C5) : Client portal (C6)
    section Launch
        28–29 Dec : Renamed to Managely : Netlify, then Vercel at managely.online : Link previews, email design, mobile polish
```

## How I worked

**1. I designed the whole product before writing a backend.** The UI spec (`description.md`) was built screen by screen against typed fixtures in `src/lib/mock/*`, with types in `src/types`. Every page supported `?state=loading|error|empty`, so empty and error states were designed rather than discovered later. When the backend arrived, each page swapped its fixture import for a DAL call with the same shape. The fixtures weren't thrown away: they became the public demo at `/demo/u`.

**2. I built one reference slice, then repeated it.** Clients (B2) was built end to end first: schema, DAL with guards, zod schemas, Server Actions, revalidation, error mapping, UI wiring. Every later slice (projects, tasks, team, documents) copied its structure. When a later slice didn't fit the template, that told me either the slice or the template needed to change.

**3. I followed a dependency order for the platform work.** Email came first, because codes and invites need it. Jobs came next, because document indexing and automations need them. Then documents, because the AI needs indexed text. Then automations, the AI and the portal. Each stage built on the one before.

**4. I kept the trade-offs written down.** Each step began with the options, a preferred choice and the reasons (Part 2 is the summary), and ended with a review of the diff. That habit caught most of the bugs below before they reached users.

## Challenges and how I solved them

### 1. Redirects that silently stopped working

- **Symptom:** sign-out sometimes didn't redirect. Later, on the live site, the login button span forever.
- **Cause:** in Next.js, `redirect()` works by **throwing** a special `NEXT_REDIRECT` error. A `try/catch` around it swallowed the redirect. On the client, a Server Action that redirects rejects its promise, and my form handler never handled that rejection, so the loading state never reset.
- **Fix:**
  - On the server, call `unstable_rethrow(error)` at the top of every catch block (it's in `toActionError`).
  - On the client, rethrow errors whose `digest` starts with `NEXT_REDIRECT`, and turn any other failure into a toast that resets the button.
- **Lesson:** in the App Router, some "errors" are control flow. Every catch block needs to know about them.

### 2. Prisma migrations quietly dropped the vector index

- **Symptom:** a new migration contained one line: `DROP INDEX "DocumentChunk_embedding_idx"`.
- **Cause:** Prisma's schema language can't describe an HNSW index. After applying a migration, `migrate dev` compared the schema with the database, found an index it didn't know about, and generated a migration to remove it.
- **Fix:**
  - A `restore_vector_index` migration with `CREATE INDEX IF NOT EXISTS … USING hnsw (embedding vector_cosine_ops)`.
  - A team rule: always run `migrate dev --create-only`, read the SQL, and delete any line that drops that index.
- **Lesson:** when the ORM can't express something, keep it in migration SQL with a comment, and review every generated migration.

### 3. Drift and "reset the schema?" prompts

- **Symptom:** `migrate dev` refused to create a migration and offered to wipe the database.
- **Cause:** the database had an enum that the migration history didn't explain (it had been edited outside a migration).
- **Fix:** make the database match the history again (drop the stray object, or reset in development), then create the migration with `--create-only`.
- **Lesson:** never edit the schema by hand. Every change goes through a migration file.

### 4. A seed script pointed at the wrong database

- **Risk:** the seed script deletes and recreates data. Supabase's pooler host (`aws-0-<region>.pooler.supabase.com`) is **shared by every project in a region**, so checking the hostname couldn't tell development from production.
- **Fix:** the seed script refuses to run unless the database **username** (`postgres.<project-ref>`) equals `SEED_ALLOWED_DB_USER`. It connects with `DIRECT_URL`, because it runs long transactions.
- **Lesson:** guard destructive scripts on something that actually identifies the target.

### 5. An onboarding redirect loop

- **Symptom:** some users bounced between `/onboarding` and the dashboard.
- **Cause:** two sources of truth disagreed: a `User.isOnboardCompleted` flag and the user's memberships.
- **Fix:** "onboarded" now means "has at least one active membership", and every guard asks only that.
- **Lesson:** don't store derived state you can compute. Two copies will eventually disagree.

### 6. The first sign-in code always failed

- **Symptom:** the first code entered was rejected; a second attempt worked.
- **Cause:** after `signIn("credentials", { redirect: false })`, the code called `auth()` to check the result. `signIn` sets the session cookie on the **response**, but `auth()` reads the **incoming request's** cookies, which didn't have it yet.
- **Fix:** trust `signIn`'s own result and redirect. Don't read the session again in the same request.
- **Lesson:** cookies set during a request become visible to `auth()` only on the next request.

### 7. Mass assignment through `data` spreads

- **Risk:** update functions spread validated input straight into `prisma.x.update({ data: { ...input } })`, and that input contained `id`, `orgId` and `clientId`.
- **Fix:** those fields were removed from the update schemas. The DAL takes `orgId` from the session and checks foreign keys (for example, "this client is in your organisation") before writing.
- **Lesson:** a browser-supplied ID in `where` can only match fewer rows. In `data`, it rewrites the row.

### 8. Email that worked locally and failed in production

These were four separate problems:

- **Invite links 404'd.** The link was built from the idempotency-key pattern instead of the token. Fixed to use `${APP_URL}/invite/${token}`, and the key now changes with each token, so "Resend invite" isn't deduplicated away.
- **Sign-in codes never arrived on the live site.** The Vercel logs showed Resend rejecting an invalid `from` field: `EMAIL_FROM` wasn't a valid sender address. Correcting the environment variable fixed it. Reading the production logs found it in minutes.
- **Emails looked broken.** Most email clients block SVG, so the logo is a hosted PNG at three times its display size. The fonts fall back cleanly in Gmail, which ignores web fonts.
- **Duplicate emails on retries.** Job-sent emails pass an idempotency key derived from the event.
- **Lesson:** test email against the real provider with production-shaped configuration before launch.

### 9. Making jobs safe to retry

- **Problem:** Inngest delivers events **at least once**, and any step can run twice: a timeout after success, or a deploy mid-run. Automations also risked triggering each other forever.
- **Fix** (see [§8](#8-background-jobs-and-automations)):
  - A run row claimed with a unique key, so duplicates exit.
  - IDs in payloads, with fresh reads inside the job.
  - One step per action, each with its own idempotency key.
  - A `source: "automation"` loop guard.
  - `updateManyAndReturn` for the overdue sweep, so overlapping runs can't claim the same task.
- **Lesson:** for every side effect, ask what happens if it runs twice, and what happens if it runs an hour late.

### 10. Direct uploads without trusting the browser

- **Problems:**
  - The browser declares the file type and size.
  - R2 rejects a signed PUT whose `Content-Type` differs from the signed one (`SignatureDoesNotMatch`).
  - CORS must allow `PUT` from the app's origin.
  - Closed tabs leave half-finished uploads behind.
- **Fix:**
  - Pin the content type when signing.
  - A bucket CORS rule for the app's origins.
  - After upload, `HEAD` the object and re-validate its **real** size and type, deleting both object and row if they fail.
  - An hourly sweep for rows stuck in `uploading`.
  - Keys start with `orgId`, so storage is tenant-partitioned too.
- **Lesson:** CORS doesn't stop a leaked signed URL from being used outside a browser. The short expiry and the server-side checks do.

### 11. Deploying: three hosts in two days

- **Netlify:** the build succeeded, but Netlify's **secrets scan** stopped the deploy. It had found my environment variable values inside Turbopack's build cache (`.next/cache/turbopack/…`), not in the shipped bundles. The workaround was to exclude that cache path from the scan.
- **Auth outside Vercel:** `/api/auth/session` returned 500 with Auth.js's `UntrustedHost` error. Vercel trusts the host automatically; other hosts need `AUTH_URL` (or `AUTH_TRUST_HOST`) set.
- **Cloudflare** was evaluated: it needs the OpenNext adapter, has CPU-time limits, and OpenNext isn't guaranteed to build on Windows. I rejected it.
- **Vercel** ran the app as-is. Netlify was unlinked, the domain moved, and the Google OAuth origins and Inngest keys were updated.
- **Lesson:** pick the host the framework is built for, unless you have a reason not to.

### 12. Google sign-in: "You aren't a user yet" (open)

- **Cause:** in the `signIn` callback, `user.id` is the **Google profile ID** until the OAuth account is linked, so looking the user up by ID finds nobody.
- **Fix in progress:** look the user up by `user.email`, and decide deliberately whether to allow linking a Google account to an existing email account.

### 13. Mobile: the keyboard gap and fighting gestures

- **Keyboard gap:** on phones, `100dvh` doesn't shrink for the on-screen keyboard, so the chat composer floated far above it. `KeyboardInset` listens to `visualViewport`. While a field is focused and the viewport has shrunk by more than 120 px, it sets `--app-h` and `data-keyboard`, and a `keyboard:` Tailwind variant hides the tab bar. I tested it with a simulated keyboard in a headless browser.
- **Board drags vs scrolling:** on touch screens, dragging a card fought with scrolling the page. I replaced `PointerSensor` with `MouseSensor` plus a `TouchSensor` that waits 160 ms with 8 px tolerance, added edge auto-scroll, and turned off scroll snapping while a card is dragged. The fix was verified with a scripted touch drag over the Chrome DevTools Protocol.

### 14. Link previews showed the homepage for every page

- **Cause:** in Next's metadata API, a page's `openGraph` object **replaces** the layout's instead of merging with it. It also drops the image generated by `opengraph-image.tsx`. Every page had inherited the homepage's URL, title and description.
- **Fix:** a `pageMeta()` helper builds each page's title, description, canonical URL, Open Graph and X card, and re-adds the image explicitly.

### 15. Smaller bugs that cost real time

- **Base UI menus crashed** with "MenuGroupContext is missing" because a `DropdownMenuLabel` sat outside a `DropdownMenuGroup`. I fixed it in three menus.
- **A file picked in the chat never reached the upload drawer.** The drawer stays mounted, so its `useState(initial)` ignored new files. A `useEffect` on the `files` prop fixed it.
- **A seed loop failed on its second pass** with P2002, because a fixed ID was created inside the loop. Fixed IDs belong outside loops.

## What I'd tell you before you start

1. **Decide the tenancy model on day one,** and make the organisation a session value that no browser input can override.
2. **Put every query behind a DAL with a guard at the top.** It's the one place to audit for permission bugs.
3. **Design the empty, loading and error states with the UI.** If they're added later, they look bolted on.
4. **Treat every background step as something that runs twice and late.**
5. **Read every generated migration** before applying it.
6. **Keep large files out of your functions:** upload straight to storage with a signed URL.
7. **Give the AI tools, not tables.** The same guards then protect both people and the model.
8. **Test the production configuration early:** real email sender, real host, real OAuth origins. Most of my launch-day bugs were configuration, not code.

---

<div align="center">
<img src="https://managely.online/brand/managely-mark.svg" width="40" alt="" />
<br/>
<sub>Managely · managely.online · diagram source: <a href="./system-design.mmd">system-design.mmd</a></sub>
</div>
