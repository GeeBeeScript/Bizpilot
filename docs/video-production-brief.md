# Managely: Production Brief for a Demo/Explainer Video

**Audience for the video:** potential employers: hiring managers, engineering leads and recruiters, some of them non-technical.
**Purpose:** show what one developer designed and built, and how well. This is a portfolio piece, not an advert.
**Who this brief is for:** the video-making agent and the people helping it. You have the live site (https://managely.online) and this brief. You do not have the codebase, so everything you need is written here.

**Tone rules for the whole video**

- No sales language. Don't use "sign up", "start your free trial", pricing, "boost your productivity", or customer-style calls to action.
- Speak about the work in the first person, from the developer's point of view: "I built…", "I chose…", "I designed it so…".
- Be honest about the demo. The public demo runs on sample data and some of its behaviour is simulated. Every simulated feature is flagged in this brief. Narration must not present a simulation as the real thing.
- Anything marked **Unverified** was not confirmed against the code or the live site. Check it while rehearsing, before recording.

---

## 1. What Managely is

**One sentence:**
Managely is a multi-tenant web app for client-service businesses (agencies, consultancies, studios). It puts clients, projects, tasks, documents and automations in one workspace, with an AI assistant that answers questions from the team's own records.

**Narration paragraph (about 30 seconds read aloud):**
> Managely is a workspace for businesses that do work for clients, like agencies, consultancies and studios. Their clients, projects, tasks, contracts and routine follow-ups usually live in five different tools. Managely brings them into one place and adds an AI assistant that answers from the team's own records, with sources. I designed and built all of it on my own: the product, the marketing site, the database, the background jobs and the AI. Everything you'll see is running live, on sample data, in a public demo workspace.

---

## 2. Site map

All pages below were checked on the live site and return a normal page, except where noted. "Login" means a sign-in is needed to see real content.

### 2.1 Public marketing pages

| URL | What's there | Click path from the homepage | Login |
|---|---|---|---|
| https://managely.online/ | Homepage. Sections, top to bottom: hero with a tabbed product showcase; a strip of customer logos and stats; "Managely AI" section; product panels; dark "Trust & control" section; testimonials; resource cards; closing banner; footer. | – | No |
| https://managely.online/#ai | The "Managely AI" section of the homepage | Header → **Managely AI** | No |
| https://managely.online/#product | The product panels section of the homepage | Header → **Product** | No |
| https://managely.online/security | Short page: Encryption, Access control, Client isolation | Header → **Security** | No |
| https://managely.online/pricing | Plans, comparison table, FAQ | Header → **Pricing** | No (**don't feature this page**) |
| https://managely.online/docs | Short stub: Getting started, Working with AI, Automations | Header → **Docs** | No |
| https://managely.online/help | Short stub: Account & billing, Contact support | Footer → **Help center** | No |
| https://managely.online/privacy, https://managely.online/terms | Legal text | Footer → **Privacy** / **Terms** | No |
| https://managely.online/login | Sign-in: email + password, **Continue with Email**, **Continue with Google** | Header → **Log in** | No (page itself) |
| https://managely.online/signup | Account creation | Header → **Start free** | No (**don't show**) |

**Header** (desktop): Managely wordmark · Product · Managely AI · Security · Pricing · Docs · **Log in** · **Try demo** · **Start free**.
**Header** (mobile): a menu button opens a drawer titled "Menu", with an X close button, the same links, plus **Try demo** and **Log in**.

### 2.2 Demo workspace (public, no login, sample data)

Entry: homepage header or hero → **Try demo**, which opens https://managely.online/demo/u/dashboard. (https://managely.online/demo also redirects there.)

Inside the demo, the left sidebar is the navigation. Its groups are **Overview** (Dashboard), **Work** (AI Assistant, Clients, Projects, Tasks, Documents, Automations), **Insights** (Reports) and **Organization** (Team, Billing, Settings). Click paths below start from the demo dashboard.

| URL | What's there | Click path |
|---|---|---|
| https://managely.online/demo/u/dashboard | "Good evening, Sarah" greeting (changes with time of day). Modules: Business Overview (KPI cards), Quick actions, Needs Attention (tabs All / Blocked / Overdue / Approvals / …), AI Business Brief, Project Health, Today's Work, Upcoming Deadlines, Recent Client Activity, Team Activity, Recent Documents, Automations. Buttons: Refresh, **Last 7 days**, **Customize**. | Sidebar → Dashboard |
| https://managely.online/demo/u/ai | AI Assistant. Conversation history on the left; empty state "What can I help you with?" with five suggested prompts; message box "Ask about your business…". | Sidebar → AI Assistant |
| https://managely.online/demo/u/ai?q=What%20is%20blocking%20the%20Customer%20Portal%3F | Same page, but it sends this question automatically when it loads. Use this for clean takes. | (direct URL) |
| https://managely.online/demo/u/clients | Client table with filters (Status, Account manager, Industry, Health, Last activity) | Sidebar → Clients |
| https://managely.online/demo/u/clients/ashcombe | Client workspace for "Ashcombe Mutual". Tabs: Overview, Projects, Contacts, Tasks, Documents, Activity, Notes, AI. | Clients → Ashcombe Mutual |
| https://managely.online/demo/u/projects | Project list, with List / Board views | Sidebar → Projects |
| https://managely.online/demo/u/projects/customer-portal | Project workspace for "Customer Portal". Tabs: Overview, Board, Tasks, Timeline, Documents, Team, Client view, Activity, AI. | Projects → Customer Portal |
| https://managely.online/demo/u/projects/customer-portal?tab=board | Kanban board. Columns: Backlog, To Do, In Progress, Review, Blocked, Done. | Customer Portal → **Board** tab |
| https://managely.online/demo/u/tasks | Tasks. Tabs: My Tasks / Team Tasks / All Tasks; views: List / Board / Calendar. | Sidebar → Tasks |
| https://managely.online/demo/u/documents | Document library (List / Grid) with a Processing column that shows indexing states | Sidebar → Documents |
| https://managely.online/demo/u/documents/d1 | Document viewer for "Change Request 4 — Claims scope.pdf". Side panel tabs: AI, Details, Versions. AI shortcuts: Summarize, Extract key requirements, Identify dates, Identify obligations, Identify risks. | Documents → Change Request 4 — Claims scope.pdf |
| https://managely.online/demo/u/automations | Automation list with filters | Sidebar → Automations |
| https://managely.online/demo/u/automations/client-onboarding | Visual workflow builder for "New client onboarding". Tabs: Workflow, Run history, Configuration. Buttons: **Test run**, **Save**, on/off toggle. | Automations → New client onboarding |
| https://managely.online/demo/u/automations/new | Empty builder | Automations → New automation |
| https://managely.online/demo/u/reports | Charts: revenue, clients, projects, team workload, AI usage; Chart / Table toggle | Sidebar → Reports |
| https://managely.online/demo/u/team | Team table with roles, status and workload | Sidebar → Team |
| https://managely.online/demo/u/billing | Billing (plan, usage, invoices). **Don't feature it**: it's pricing-adjacent. | Sidebar → Billing |
| https://managely.online/demo/u/settings | Settings sections: General, Profile, Team & Permissions, Security, Notifications, AI, Integrations, Data; Appearance: Light / Dark / System | Sidebar → Settings |
| https://managely.online/demo/u/notifications | Notification inbox with category tabs | Top bar → bell icon |

**Top bar** (on every demo page):
- Search field, "Search clients, projects, tasks, documents", with a **Ctrl K** hint. It opens a command palette.
- **New** menu: New client, New project, New task, Upload document, New automation, Invite team member.
- Notifications bell, Help menu, account menu. The account menu has the theme switch (Light / Dark / System) and Sign out.

**Demo banner:** a small fixed banner reads "Demo workspace · Sample data · nothing you change is saved". It can be hidden (button "Hide demo banner"). Recommendation: keep it visible in at least the first demo shot, for honesty, then hide it for cleaner frames.

### 2.3 Pages that need a login (not needed for this video)

| URL | What it is | Status |
|---|---|---|
| https://managely.online/u/dashboard (and other /u/… pages) | The real app for signed-in teams. Same screens as the demo, real data. | Redirects to sign-in |
| https://managely.online/onboarding | New-organisation setup | Redirects to sign-in |
| https://managely.online/portal | Client portal: what a business's own client sees (their projects, shared documents, approvals) | Redirects to sign-in |
| https://managely.online/admin | Platform admin | Redirects to sign-in |

You can show the client portal idea without logging in. Use the **Client view** tab of the Customer Portal project in the demo: it previews what a client would see.

The only thing that truly needs an authenticated page is the **real AI**. The demo's AI answers are scripted (see §3, feature 1). If the developer wants one real AI exchange on screen, it must be recorded in a signed-in test workspace that holds only dummy data. That's an open question for the developer; see the questions list at the end.

---

## 3. Features, ranked

The ranking follows what an employer learns from each feature: engineering depth first, then product and interaction quality.

### Must-have features

---

#### 1. AI Assistant: answers with sources, and an approval step for actions

**What it is and why it matters.** A chat assistant that answers questions about the business, like "What is blocking the Customer Portal?". Answers include status cards, numbered citations [1][2][3] pointing to the records they came from, and a recommended next step. It can also propose an action ("Create a high-priority task for James") that a person must review and approve. This is the headline feature and the hardest engineering in the project.

**What it shows about the developer.** Working AI integration beyond a chat box:
- retrieval over the team's own documents (search by meaning)
- tool calls that read live data
- answers limited to what the user's role is allowed to see
- sources shown for every answer
- a human-in-the-loop design for anything that would change data

**Honesty flags (narration must respect these):**
- **The demo AI is scripted.** In the public demo, answers are pre-written and picked by keywords in the question (for example "blocking" or "risk" gives the blocker answer; "prioritize" or "today" gives a priority table; "draft" or "status update" gives an email draft). No real model runs in the demo.
- **The real assistant** (signed-in workspaces only) uses OpenAI. It streams its answer and calls read-only tools: list tasks, members, projects and clients, get project details, and search documents. Every tool call is permission-checked.
- **The approve step is simulated in the demo, and it isn't in the live product yet.** In the live build the assistant only reads and answers; it never changes records. The Review → Approve flow in the demo shows the design for future actions. Narrate it as "the approval flow I designed", not "the AI creates tasks".

**URL and click path.** https://managely.online/demo/u/ai?q=What%20is%20blocking%20the%20Customer%20Portal%3F, or Dashboard → sidebar **AI Assistant** → click a suggestion or type a question.

**Steps and expected results:**
1. Open the URL above. The question appears as a user message and a loader cycles through "Analyzing project activity…", "Retrieving relevant documents…", "Preparing recommendations…".
2. The answer appears:
   - Status cards: Blocked tasks 3, Days to deadline 18, Progress 62%.
   - A "Found in your data" list with [1][2][3] citations.
   - "Recommended next step".
   - A proposed action card, "Create a high-priority task for James", with Task "Stub policy-API auth service", Assignee James Okafor, Priority High, Due In 2 days, Project Customer Portal. Buttons: **Review**, **Approve**, **Dismiss**.
3. Click **Review**. A dialog says "Review and edit before approving. Nothing happens until you approve." Click **Approve & run**.
4. A toast confirms "Task created" with an **Undo** option. (Simulated.)
5. Optional second question: type "Draft a status update for Michael" to get an email draft with the action "Send this update to Michael Brennan". **Unverified:** the exact reply to this wording. The keyword "draft" should trigger the draft answer; rehearse it first.

**Record, zoom and call out:**
- Zoom on the citation markers [1][2][3] and the "Found in your data" list.
- Zoom on the proposed-action card and the sentence "Nothing happens until you approve."
- Callout text: "Answers cite their sources" · "AI proposes, a person approves".
- Also worth a 1-second glance: the context picker "Context: All of Halden & Rowe" (the AI can be pointed at a whole workspace, one client or one project).

**Avoid:**
- Typing questions that don't match a scripted answer. They fall back to a generic Ashcombe summary, which looks off-topic.
- Typing anything with the word "fail". It deliberately shows the error state "Generation failed".
- The homepage "Ask" box. Submitting it sends you to the sign-up page.
- Any claim that the demo answer came from a live model.

---

#### 2. Automations: a visual workflow builder

**What it is and why it matters.** Teams build "when this happens, do that" rules on a drag-and-drop canvas. For example: *Client created → if status is Onboarding → create onboarding tasks, send a welcome email, notify the account manager.* The canvas shows triggers, conditions and actions as connected cards, and the builder has a Test run and a run history.

**What it shows about the developer.** A non-trivial interactive editor (node canvas, palette, validation), plus backend design. In the real product, automations run as background jobs on Inngest, an event-driven job platform, with retries and a record of every run.

**Honesty flags:**
- **Test run is simulated in the demo.** It animates the steps one by one, then shows "Test run succeeded" with "{n} steps · no real records were changed". Nothing executes.
- Run history in the demo is sample data.
- The **AI steps** in the palette ("Generate AI summary", "AI classify") are labelled **Soon**: they're not built yet. Don't drag them in or describe them as working.
- What the real product supports today:
  - Triggers: Task completed, Task overdue, Client created, Project created, Document uploaded.
  - Condition: "Field matches…".
  - Actions: Create task, Update task, Notify user.
  - Some demo sample automations show steps beyond this, such as "Send welcome email" and "Every Friday 9:00". Narrate the builder, not those specific steps.

**URL and click path.** https://managely.online/demo/u/automations/client-onboarding, or Dashboard → sidebar **Automations** → **New client onboarding**.

**Steps and expected results:**
1. Open the page. The **Workflow** tab shows the canvas: "Client created" → "Status is Onboarding" → three actions on the "yes" branch.
2. Click **Test run** (play icon). Each step lights up in order, about 0.85 s apart. Then the toast "Test run succeeded" appears.
3. Click the **Run history** tab. Past runs appear, with per-step results.
4. Optional: drag a "Task completed" item from the palette on the left onto the canvas to show the editor working. Only one trigger is allowed, so the trigger items are disabled while one exists. **Unverified:** whether dropping a second card into this existing flow looks clean. Rehearse it, or use https://managely.online/demo/u/automations/new for a from-scratch build instead.

**Record, zoom and call out:**
- Record the full Test run animation at normal speed.
- Zoom on the toast "no real records were changed".
- Callout text: "Runs in the background, with retries".

**Avoid:**
- **Save**/**Create** on a new automation. The demo blocks creates and shows "You're in the demo workspace".
- The **Soon** AI items.
- The "Payment failed follow-up" sample. It's pricing-adjacent.

---

#### 3. Project board: drag-and-drop with instant feedback

**What it is and why it matters.** A Kanban board for each project. Tasks move between Backlog, To Do, In Progress, Review, Blocked and Done. It's the most "everyday" screen and shows the app feels fast.

**What it shows about the developer.** Interaction quality:
- Optimistic updates: the card moves instantly, then the save happens.
- An **Undo** toast after each move.
- Keyboard accessibility: cards can be moved with the keyboard as well as a mouse.
- A consistent component system.

**Honesty flag.** In the demo the move stays on screen until you reload, and then resets. In the real app it saves.

**URL and click path.** https://managely.online/demo/u/projects/customer-portal?tab=board, or Dashboard → sidebar **Projects** → **Customer Portal** → **Board** tab.

**Steps and expected results:**
1. Open the board. Six columns of task cards with assignee avatars and priority markers.
2. Drag "SSO login flow QA" from **To Do** to **In Progress**. The card moves, and a toast reads "Moved to In Progress" with **Undo**.
3. Optional: click **Undo**. The card returns.

**Record, zoom and call out:** record the drag at normal speed, with the cursor visible. Callout text: "Instant, with undo".

**Avoid:**
- **Add task** / "Add to …" buttons. Creates are blocked in the demo.
- The "Resolve Ashcombe API authentication" card in **Blocked**: leave it there, because it matches the AI story in feature 1.

---

#### 4. Documents: upload, indexing and AI over a file

**What it is and why it matters.** Contracts and briefs are uploaded, then processed in the background: text extraction, analysis, indexing for search. After that the AI can answer questions about them. The viewer has an AI side panel with one-click prompts.

**What it shows about the developer.** A real file pipeline:
- Uploads go directly from the browser to cloud storage (Cloudflare R2) through short-lived signed links.
- A background job extracts the text and creates embeddings, which let the AI search by meaning, stored in Postgres with pgvector.
- Each document shows its processing state.

**Honesty flags:**
- In the demo the processing states (indexing, processing, failed) are sample data. Upload is blocked.
- The AI side panel in the viewer uses the same scripted demo AI. **Unverified:** what clicking **Summarize** on this document returns. Rehearse it. If the answer doesn't match the document, show the panel and the shortcut buttons without clicking.

**URL and click path:**
- List: https://managely.online/demo/u/documents (Dashboard → sidebar **Documents**)
- Viewer: https://managely.online/demo/u/documents/d1 (click "Change Request 4 — Claims scope.pdf")

**Steps and expected results:**
1. On the list, pause on the **Processing** column. Different documents show different states: one ready, "Security Requirements.pdf" indexing, others processing or failed.
2. Open "Change Request 4 — Claims scope.pdf". The document opens with page controls (previous/next, zoom, search, fullscreen, download) and the side panel on its **AI** tab.
3. Show the shortcut buttons: Summarize, Extract key requirements, Identify dates, Identify obligations, Identify risks.
4. Briefly click **Versions** to show version history exists.

**Record, zoom and call out:** zoom on the processing states and the AI shortcut buttons. Callout text: "Every file becomes searchable".

**Avoid:**
- **Upload document**, **New version** and **Hide from client** (blocked or misleading in the demo).
- **Download** buttons (they open a browser dialog).

---

#### 5. Dashboard: one screen for the whole business, and customisable

**What it is and why it matters.** The first screen after "Try demo". It shows:
- KPI cards: Active Clients 24, Active Projects 12, Overdue Tasks 15, Revenue (MTD) $67,858, AI Usage 68%
- a "Needs Attention" list
- an AI Business Brief
- project health, deadlines and activity

**Customize** lets the user drag modules into a different order and hide or show them.

**What it shows about the developer.** Information design, plus a drag-to-rearrange layout with sensible defaults.

**Honesty flag.** All figures are sample data.

**URL and click path.** https://managely.online/demo/u/dashboard, or Homepage → **Try demo**.

**Steps and expected results:**
1. Arrive on the dashboard, landing at the top.
2. Click **Customize**. Modules get drag handles and hide buttons, and a bar with **Reset layout** and **Done** appears.
3. Drag one module, such as "AI Business Brief", to a new spot. Click **Done**.

**Unverified:** whether the new layout survives a page reload. Don't rely on it; click **Reset layout** between takes.

**Record, zoom and call out:** a slow pan down the dashboard, then the Customize drag. Callout text: "Everything that needs attention, on one screen".

**Avoid:**
- Lingering on the Revenue card or AI credits. They read as sales metrics.
- The "Automation" quick action, which leads to a creation flow that is blocked.

---

### Cuttable features (use if time allows, in this order)

| # | Feature | Where | Why it's worth showing | Notes / avoid |
|---|---|---|---|---|
| 6 | **Client workspace** | https://managely.online/demo/u/clients/ashcombe | Shows how the data connects: one client's projects, contacts, tasks, documents, notes and AI in tabs | Skip **Invite to portal** and **New project** (blocked). |
| 7 | **Client view** (client portal preview) | https://managely.online/demo/u/projects/customer-portal?tab=client | Shows that clients get their own, limited view of a project | The real portal needs a client login; this tab is the safe way to show it. |
| 8 | **Command search** | Any demo page → press **Ctrl K** (Cmd K on Mac) | Keyboard-first design. Type "harbor" to see clients, projects and tasks matched together. | Search only covers the sample data. |
| 9 | **Dark mode** | Account menu (top right) → theme → **Dark** | A full, separately designed dark theme, not an automatic colour flip | Switch back to Light afterwards. |
| 10 | **Mobile layout** | Any demo page at phone width | The whole app works on a phone: the sidebar becomes a drawer and layouts reflow to one column (**Unverified:** exactly how each table looks at phone width; rehearse it) | See §7 for the device size. |
| 11 | **Tasks views** | https://managely.online/demo/u/tasks | The same tasks shown as List / Board / Calendar | – |
| 12 | **Reports** | https://managely.online/demo/u/reports | Charts with a Chart/Table toggle (accessible alternative) | Skip the revenue charts, or keep them brief. |
| 13 | **Team & roles** | https://managely.online/demo/u/team, then Settings → **Team & Permissions** | Role-based access: owner, admin, member and client roles see different things | Changes "stick" only until reload. |
| 14 | **Homepage AI section** | https://managely.online/#ai | Animated illustration of the assistant | Don't submit the Ask box (it goes to sign-up). |

**Never show (anywhere in the video):**
- **Pricing**, the Billing page, plan names, or the "Start free trial" / "Start free" / "See pricing" buttons.
- **Homepage logo strip and stats** ("Trusted by 2,000+ service teams", the company logos, "+38%", "6 hrs", "3x"). These are placeholder marketing content, not real customers.
- **Testimonials** and the customer quotes in the product panels. Also placeholders.
- **The "Encrypted, in the region you choose" card** in the homepage's dark "Trust & control" section, and the Security page's Encryption and 2FA lines. Encryption in transit and at rest comes from the hosting providers, not from anything built in Managely. Choosing a data region and 2FA aren't implemented (**Unverified** for 2FA; treat as not built). The other cards in that section are fine to show.
- **The Help and Docs pages.** They are short placeholders.
- **The login and sign-up forms** with anything typed into them.
- Pages with `?state=empty`, `?state=error` or `?state=failing` in the URL. These deliberately show empty or error designs.
- Any toast reading "You're in the demo workspace". It means a blocked create or delete was clicked; retake the shot.

---

## 4. System design, in plain language

Use this for the architecture scene. Each line is one idea, and one diagram element.

**The big picture**
- **One app, three audiences.** The public website, the team's workspace, and a separate portal for the team's clients all run from one Next.js web app. It's hosted on **Vercel**, so it deploys automatically and scales without servers to manage.
- **Every business's data is kept separate.** Each team is an organisation. Before any data is read or written, the app checks two things: that the person belongs to that organisation, and that their role allows the action. The checks sit in one shared layer, so no screen can skip them.
- **Clients see only what's shared.** The client portal has its own, stricter checks. A client sees only their own projects and the documents marked as shared.

**Where things live**
- **Database:** PostgreSQL on **Supabase**, accessed through **Prisma**, which gives type-checked queries.
- **Files:** **Cloudflare R2.** The browser uploads files straight to storage through a short-lived signed link, so large files never pass through the app server.
- **Sign-in:** **Auth.js**, with Google sign-in or email + password confirmed by an emailed code. Emails are sent through **Resend**.

**Work that happens in the background**
- **Inngest** runs jobs outside of page requests, with automatic retries. These jobs:
  - index new documents
  - run automations when something happens (a task is completed, a client is created…)
  - email assignees
  - flag overdue tasks every hour
  - clean up abandoned uploads and expired codes

**How the AI works** (real product)
1. When a document is uploaded, a background job pulls out its text, splits it into passages, and turns each passage into an **embedding** (a numeric fingerprint of its meaning, from OpenAI). The embeddings are stored in the same Postgres database using **pgvector**.
2. When someone asks a question, the assistant (OpenAI) can call a small set of **read-only tools**: look up tasks, projects, clients and team members, and search documents by meaning.
3. Every tool call goes through the same permission checks as the rest of the app, so the AI can never see more than the person asking.
4. The answer streams back word by word, with links to its sources.

**Suggested diagram** (simple left-to-right, three rows):

```
People:    Team member  ·  Client  ·  Visitor
              │            │           │
App:       [ Next.js on Vercel — website · workspace · client portal ]
              │  every request: who are you? which organisation? what may you do?
Services:  Supabase Postgres (data + pgvector) · Cloudflare R2 (files) · Inngest (background jobs)
           OpenAI (AI answers + embeddings) · Resend (email) · Google (sign-in)
```

Use the official logos for Next.js, Vercel, Supabase, PostgreSQL, Prisma, Cloudflare, Inngest, OpenAI, Resend and Google, on light backgrounds, at equal visual weight. Animate the request travelling down: person → app → permission check (a small shield or lock icon) → services.

---

## 5. Design system: match the video's graphics to it

### 5.1 Colour (product UI)

| Role | Light theme | Dark theme |
|---|---|---|
| Page background ("porcelain") | `#F7F9FC` | `#061527` |
| Card / surface | `#FFFFFF` | `#0C2039` |
| Main text ("ink") | `#172333` | `#DCE5F0` |
| Primary (buttons, links, focus) | `#2563A8` | `#3B7BC8` |
| Brand navy (wordmark, headings accents) | `#123A63` | – (the wordmark is `#F7FAFD` on dark) |
| Borders | `#DCE3EC` | white at 9% opacity |
| Muted surface | `#EEF2F7` | `#10294A` |
| Success | `#16866A` | `#34B892` |
| Warning | `#D28A24` | `#E9A847` |
| Danger | `#C74747` | `#E06A6A` |
| **AI (gold), used only for AI** | `#C9A45C`, text `#85652A` | `#D9B877`, text `#E6CD94` |

**Area colours.** Each section of the app has its own accent colour. Use the matching colour when a graphic refers to that area.

| Area | Light | Dark |
|---|---|---|
| Projects | `#2563A8` | `#4B8FE0` |
| Clients | `#6B4FC8` | `#9A84EC` |
| Tasks | `#D9772B` | `#E99148` |
| Documents | `#CF4B5B` | `#E46F7E` |
| Automations | `#22955F` | `#3DB97C` |
| AI | `#C9A45C` | `#D9B877` |
| Reports | `#4F5BD5` | `#7C86EA` |
| Team | `#138A92` | `#34B3BB` |
| Dashboard, Billing, Settings (brand) | `#123A63` | `#5B9BE0` |

**Marketing site extras:**
- Dark band "night": `#0A1424`, with secondary `#111E33`
- Warm "sand" backgrounds: `#F3F1EC`, `#E9E5DC`
- Secondary text: `#46546A`; tertiary text: `#637286`

### 5.2 Type

- **Headings:** Poppins. Semibold (600) in the app. On marketing pages, large headlines are Medium (500) with tight letter-spacing (about −0.04em).
- **Body text, UI and numbers:** Instrument Sans.
- **Accent words in marketing headlines:** Fraunces *italic* (soft, rounded). For example, the italic "*one*" in "Run your client work from *one* place."
- **Small labels and eyebrows on marketing pages:** Space Mono, uppercase.
- **Code and keyboard keys in the app:** Geist Mono.
- All are free Google Fonts (Geist Mono is from Vercel). The video's own titles should use **Poppins** for headings, **Instrument Sans** for captions, and Fraunces italic for at most one accent word per title.

### 5.3 Shape, space, shadow, icons, motion

- **Corner radius:**
  - App base 10px (cards and inputs are close to it).
  - Marketing: pill buttons (fully rounded); cards 10–22px, large panels up to about 36px.
- **Spacing:** generous. Marketing sections have 72–128px vertical padding, with a 1240px max content width.
- **Shadows:** soft and navy-tinted, never grey-black.
  - Light theme scale, from subtle to strong:
    - `0 1px 2px rgb(8 28 51 / 6%)`
    - `0 4px 12px -4px rgb(8 28 51 / 14%)`
    - `0 10px 28px -10px rgb(8 28 51 / 22%)`
    - `0 24px 56px -18px rgb(8 28 51 / 32%)`
  - Dark theme uses darker, deeper versions.
- **Icons:** Lucide (thin 2px line icons, rounded ends). Use Lucide for any icon the video adds.
- **Motion:**
  - Short and calm: about 150–300ms, ease-in-out, no bounce.
  - The AI uses a slow gold "pulse" (2s loop) while working.
  - The app turns animation off for users who ask their system for reduced motion.

### 5.4 How the video's own graphics should look

- **Background for title and diagram cards:** porcelain `#F7F9FC`, with a white card and a soft navy shadow. For the dark "architecture" or closing card, use night `#0A1424` with ink `#F3F6FB`.
- **Text colour:** ink `#172333`. Use primary blue `#2563A8` for highlights, arrows and connectors.
- **Gold is for AI only.** Use `#C9A45C` exclusively in callouts about the AI, and never as a general accent. This mirrors the product's own rule.
- **Callout labels:** small white pills with a 1px `#DCE3EC` border, Instrument Sans 600, with a Lucide icon in the relevant area colour.
- **Zooms:** smooth 1.0→1.6× scale over ~400ms, ease-in-out. Hold, then return. No spinning, no glitch transitions, no neon.
- **Cursor:** visible, normal size. A soft highlight ring on click is fine.
- **Wordmark:** "Managely" in navy `#123A63` on light backgrounds, `#F7FAFD` on dark. Don't recolour or stretch it. Capture it from the live site header or the browser tab icon.

---

## 6. Scene-by-scene flow

**Recommended length: about 2 minutes 50 seconds** (range 2:30–3:15).
- Employers skim. Under 3 minutes respects a recruiter's attention.
- Five must-have features at 15–25 seconds each, plus a short architecture section, is enough to prove depth without becoming a tutorial.
- A 60-second cut-down is easy to make from scenes 1, 5, 6, 7 and 10.

Narration totals about 400 words at a calm 140–150 words per minute. Timings include on-screen action time.

| # | Time | Page / visual | On-screen action | Narration (voice-over) |
|---|---|---|---|---|
| 1 | 0:00–0:10 | https://managely.online/demo/u/ai?q=What%20is%20blocking%20the%20Customer%20Portal%3F | Page loads; question appears; loader stages tick; answer with status cards and citations lands. Small lower-third: "Public demo · sample data". | "What's blocking this project? Here's the answer, with the evidence it's based on, and a suggested fix waiting for a person to approve." |
| 2 | 0:10–0:16 | Title card (porcelain background) | Managely wordmark, then the line "Designed and built end to end by [Developer name]" | "This is Managely. I designed and built it on my own, end to end." |
| 3 | 0:16–0:30 | https://managely.online/ | Hero at the top. Click two showcase tabs ("Contracts & docs", then "Managely AI"). Stop before the logo strip. | "It's a workspace for businesses that do client work, like agencies and consultancies. Clients, projects, documents and automations live in one place, with an AI assistant built in." |
| 4 | 0:30–0:44 | Click **Try demo** → https://managely.online/demo/u/dashboard | Land on the dashboard; slow pan; click **Customize**, drag "AI Business Brief" to a new spot, click **Done**. | "This is the live demo workspace, on sample data. The dashboard pulls everything that needs attention onto one screen, and every team can arrange it their own way." |
| 5 | 0:44–1:00 | Sidebar → Projects → Customer Portal → **Board** | Drag "SSO login flow QA" from To Do to In Progress; toast "Moved to In Progress" with Undo. | "Work moves on a board. Updates feel instant because the screen changes first and saves in the background, with an undo if you change your mind. It all works from the keyboard too." |
| 6 | 1:00–1:16 | Sidebar → Documents, then open "Change Request 4 — Claims scope.pdf" | Pause on the Processing column; open the file; show the AI panel's shortcut buttons; tap **Versions**. | "Contracts and briefs upload straight to cloud storage. A background job reads each one and indexes it, so the assistant can search it by meaning and quote it back." |
| 7 | 1:16–1:38 | Sidebar → Automations → **New client onboarding** | Show the canvas; click **Test run**; steps light up in order; toast "Test run succeeded… no real records were changed"; open **Run history** briefly. | "Teams can automate the routine work. When a new client is added, Managely can create the onboarding tasks and notify the right people. The test run here is a dry run. In the real product, these workflows run as background jobs with automatic retries, and every run is logged." |
| 8 | 1:38–2:00 | Back to the AI answer from scene 1 (sidebar → AI Assistant → history: "What is blocking the Customer Portal?") | Zoom on the citations [1][2][3]; click **Review** on the proposed task; dialog "Nothing happens until you approve"; **Approve & run**; toast with Undo. | "A word on the AI. In this public demo, the answers are pre-written so anyone can try it safely. In a real workspace, the assistant uses OpenAI with read-only tools, and it can only see what the person asking is allowed to see. Changes always go through an approval step like this one: the AI proposes, a person decides." |
| 9 | 2:00–2:12 | Montage: Ctrl K search → account menu → Dark → phone-width view | Type "harbor" in the palette; switch to Dark; cut to the mobile dashboard; switch back to Light. | "Polish matters too: keyboard search across everything, a properly designed dark theme, and a layout that works on a phone." |
| 10 | 2:12–2:40 | Architecture diagram (§4), animated | Build the three rows in turn; animate a request travelling down, stopping at a shield icon for the permission check. | "Under the hood, it's one Next.js app on Vercel. Every request is checked against the user's organisation and role before it touches the database. That's Postgres on Supabase, which also stores the document embeddings. Files go to Cloudflare R2, background work runs on Inngest, and email goes through Resend." |
| 11 | 2:40–2:50 | Closing card (night background) | Wordmark; "Try the live demo: managely.online/demo"; developer name and contact link (to be confirmed) | "Managely is live, and the demo is open to anyone. Thanks for watching." |

**Hook rationale.** Scene 1 opens on the most impressive moment: a direct question answered with evidence and an action waiting for approval. Viewers see the result before any explanation. The lower-third keeps it honest from the first second, and scene 8 explains it fully.

---

## 7. Recording notes

**Viewport and capture**
- Desktop: browser content area **1920×1080** at 100% zoom. Or record 1440×900 on a high-DPI (2×) screen and export at 1080p. Hide the bookmarks bar, extensions and other tabs. Use a clean browser profile.
- Mobile: **390×844** (a standard phone size) in the browser's device mode, or a real phone. Show the demo dashboard and open the sidebar drawer. Optionally show the homepage menu drawer ("Menu" with the X close button).
- Frame rate 30 or 60 fps. Keep the cursor visible.

**Theme**
- **Light** for everything except the deliberate dark-mode moment in scene 9.
- The demo remembers the theme choice in the browser. Set it back to Light after scene 9 and before any retakes.

**Starting state**
- Before each take, open the page once to warm it up. The first load can take 2–6 seconds; nobody should watch a loading screen.
- **Reload before each take.** Demo edits (moved cards, approved actions, toggles) stay on screen until a reload, then reset to the original sample data.
- The dashboard greeting depends on the local time ("Good morning/afternoon/evening, Sarah"). Either is fine; keep it consistent across takes of the same scene.
- Dates in the sample data are relative to today ("1d overdue", "in 2 days"), so they always look current.
- Demo banner: show it in scene 4, then hide it with "Hide demo banner" for later scenes.
- Close any toasts before moving to the next scene.

**Data and privacy**
- **Only the built-in sample data may appear.** Sample people include Sarah Chen, James Okafor, Priya Nair and Michael Brennan. Sample companies include Ashcombe Mutual, Pellham & Croft and Varnell Freight. The sample organisation is "Halden & Rowe". All of these are fictional.
- Never record the login page with anything typed into it, the signed-in app, email inboxes, the hosting dashboards, terminal windows, or anything showing keys, passwords or real email addresses.
- Don't record the browser address bar on signed-in pages. On demo pages the address bar is fine, but cropping it out looks cleaner.

**Audio**
- Calm, clear voice-over and light background music, ducked under the voice. No stock "tech hype" tracks.
- Captions burned in or supplied as a file, since many viewers watch muted.

**Final checks before export**
- No pricing, sign-up buttons, placeholder logos or testimonials on screen.
- No narration claims that the demo AI, the Test run or the AI approval flow is live behaviour.
- Every callout's colour follows §5 (gold only for AI).
