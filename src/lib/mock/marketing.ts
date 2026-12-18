// Public-site content. Copy lives here so pages stay compositional.
// PLACEHOLDERS: customer names, logos, quotes and stats below are invented for layout.
// Replace them with real, permission-cleared customer proof before launch.

export type PanelId = "projects" | "documents" | "automations" | "portal";

/** Colour-blocked feature panels on the home page (tone class → pastel set in marketing.css) */
export const panels: {
  id: PanelId;
  tone: string;
  eyebrow: string;
  title: string;
  accent: string;
  body: string;
  points: string[];
  proof: { company: string; result: string };
  more: { label: string; href: string };
}[] = [
  {
    id: "projects",
    tone: "mk-tone-blue",
    eyebrow: "Projects & tasks",
    title: "Every project and task,",
    accent: "finally connected",
    body: "Clients, tasks, milestones and deadlines live together, so the status of any piece of work is one click away.",
    points: ["Boards, timelines and milestones per project", "Tasks with owners, dependencies and due dates", "Blockers surfaced before they become escalations"],
    proof: { company: "Northwind Studio", result: "cut weekly status meetings in half within a month." },
    more: { label: "Explore projects", href: "/docs" },
  },
  {
    id: "documents",
    tone: "mk-tone-peach",
    eyebrow: "Contracts & documents",
    title: "Turn every contract into",
    accent: "answers you can cite",
    body: "Upload contracts and requirements. BizPilot pulls out dates, obligations and risks, and links them to the work.",
    points: ["Private storage with signed, expiring links", "Key dates and terms extracted automatically", "Share with clients only when you choose"],
    proof: { company: "Halcyon & Co", result: "never missed a contract renewal after moving their files in." },
    more: { label: "Explore documents", href: "/docs" },
  },
  {
    id: "automations",
    tone: "mk-tone-mint",
    eyebrow: "Automations",
    title: "Put the busywork",
    accent: "on autopilot",
    body: "Onboarding checklists, reminders and follow-ups run themselves, with a clear history of every run.",
    points: ["Triggers, conditions and actions, no code", "Runs you can inspect and retry", "AI steps that still ask before acting"],
    proof: { company: "Meridian Partners", result: "automated onboarding for 40 new clients a quarter." },
    more: { label: "Explore automations", href: "/docs" },
  },
  {
    id: "portal",
    tone: "mk-tone-lilac",
    eyebrow: "Client portal",
    title: "Give clients a portal",
    accent: "they'll actually use",
    body: "Clients see progress, approve deliverables and find their files, without ever seeing your internal notes.",
    points: ["Approvals and sign-offs in one place", "Client-visible preview before you share", "Free for client collaborators"],
    proof: { company: "Copperleaf", result: "gets approvals back 3x faster than over email." },
    more: { label: "Explore the portal", href: "/docs" },
  },
];

/** Placeholder wordmarks (styled text, not real logos) */
export const customerLogos: { name: string; className?: string }[] = [
  { name: "Northwind", className: "font-heading font-semibold" },
  { name: "Halcyon & Co", className: "font-[family-name:var(--mk-serif)] italic text-[1.35rem]" },
  { name: "BRIGHTLINE", className: "font-[family-name:var(--mk-mono)] font-bold text-[0.95rem] tracking-[0.2em]" },
  { name: "Meridian", className: "font-heading font-medium" },
  { name: "copperleaf", className: "font-heading font-semibold lowercase tracking-[-0.04em]" },
  { name: "Atlas Studio", className: "font-heading font-light" },
  { name: "Juniper Legal", className: "font-[family-name:var(--mk-serif)] text-[1.35rem]" },
  { name: "KESTREL", className: "font-heading font-bold tracking-[0.12em] text-[1rem]" },
];

export const customerStats: { value: string; label: string; tone: string }[] = [
  { value: "+38%", label: "on-time delivery", tone: "mk-tone-blue" },
  { value: "6 hrs", label: "saved per manager, weekly", tone: "mk-tone-mint" },
  { value: "3x", label: "faster client approvals", tone: "mk-tone-lilac" },
];

export const testimonials: { company: string; quote: string; name: string; role: string; stat: { value: string; label: string }; tone: string }[] = [
  { company: "Northwind Studio", quote: "We used to run the agency from five tools and a spreadsheet. Now the whole team works from one place, and clients stopped asking for updates.", name: "Sarah Mensah", role: "Managing director", stat: { value: "50%", label: "fewer status meetings" }, tone: "mk-tone-blue" },
  { company: "Halcyon & Co", quote: "The contract extraction alone paid for it. Renewal dates and notice periods show up before they become a problem.", name: "James Okafor", role: "Operations lead", stat: { value: "0", label: "missed renewals this year" }, tone: "mk-tone-peach" },
  { company: "Brightline", quote: "I ask BizPilot what changed this week and get an answer with links to the actual tasks. It's the first AI tool my team trusts.", name: "Amara Kalu", role: "Head of delivery", stat: { value: "10 min", label: "to prepare a client review" }, tone: "mk-tone-gold" },
  { company: "Meridian Partners", quote: "Onboarding a client is now one automation. Tasks, emails and the portal invite all happen without anyone remembering to do them.", name: "Rob Lindqvist", role: "Founder", stat: { value: "40", label: "clients onboarded per quarter" }, tone: "mk-tone-mint" },
];

export type PlanCell = string | boolean;

/** Pricing comparison, grouped like Clay's table */
export const comparisonGroups: { group: string; rows: { feature: string; values: [PlanCell, PlanCell, PlanCell] }[] }[] = [
  {
    group: "Workspace",
    rows: [
      { feature: "Team members", values: ["5", "20", "Unlimited"] },
      { feature: "Clients", values: ["25", "Unlimited", "Unlimited"] },
      { feature: "Active projects", values: ["10", "Unlimited", "Unlimited"] },
      { feature: "Storage", values: ["10 GB", "100 GB", "1 TB"] },
    ],
  },
  {
    group: "AI & documents",
    rows: [
      { feature: "AI credits / month", values: ["1,000", "10,000", "50,000"] },
      { feature: "Document processing", values: ["100 docs / mo", "1,000 docs / mo", "Unlimited"] },
      { feature: "Reports", values: ["Basic", "Full", "Full + exports API"] },
    ],
  },
  {
    group: "Automation & clients",
    rows: [
      { feature: "Automations", values: [false, "25 active", "Unlimited"] },
      { feature: "Client portal", values: [false, true, true] },
      { feature: "Integrations", values: ["Google", "Google, Slack, Stripe", "All + custom API"] },
    ],
  },
  {
    group: "Security & support",
    rows: [
      { feature: "Roles & permissions", values: [true, true, true] },
      { feature: "SSO", values: [false, false, true] },
      { feature: "Support", values: ["Email", "Priority email", "Dedicated manager"] },
    ],
  },
];

export const faqs = [
  { q: "Is there a free trial?", a: "Yes. Every plan starts with a 14-day trial with all Growth features. No card required." },
  { q: "What counts as an AI credit?", a: "Each AI answer, summary, classification or document analysis uses credits based on how much context it reads. Typical questions use 1–3 credits." },
  { q: "Can clients see my internal notes?", a: "Never. Client contacts only see what you explicitly share through the client portal, and every project has a client-visible preview so you can check." },
  { q: "Does the AI change things on its own?", a: "No. AI can propose tasks, emails and status changes, but every action waits for a person to approve it." },
  { q: "Can I change plans later?", a: "Anytime. Upgrades apply immediately with prorated billing; downgrades apply at your next renewal." },
  { q: "Where is my data stored?", a: "In encrypted storage in the region you choose at signup (EU or US). You can export everything at any time from Settings → Data." },
];
