import {
  ArrowLeftRight,
  Brain,
  Building2,
  ChartColumnIncreasing,
  ClipboardCheck,
  CreditCardCheck,
  FileChartColumnIncreasing,
  FileText,
  FolderOpen,
  House,
  Settings,
  Stamp,
  UserGroup,
  UserPlus,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/** Colour identity per product area (tokens in globals.css → "Area identities") */
export type Area = "brand" | "ai" | "clients" | "projects" | "tasks" | "documents" | "automations" | "reports" | "team";

export type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string; area?: Area };
export type NavGroup = { label: string; items: NavItem[] };

/** Primary navigation (spec §4.1). Icons kept from the original sidebar where they existed. */
export const navGroups: NavGroup[] = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/u/dashboard", icon: ChartColumnIncreasing, area: "brand" }] },
  {
    label: "Work",
    items: [
      { label: "AI Assistant", href: "/u/ai", icon: Brain, area: "ai" },
      { label: "Clients", href: "/u/clients", icon: UserGroup, area: "clients" },
      { label: "Projects", href: "/u/projects", icon: FolderOpen, area: "projects" },
      { label: "Tasks", href: "/u/tasks", icon: ClipboardCheck, badge: "5", area: "tasks" },
      { label: "Documents", href: "/u/documents", icon: FileText, area: "documents" },
      { label: "Automations", href: "/u/automations", icon: Workflow, area: "automations" },
    ],
  },
  { label: "Insights", items: [{ label: "Reports", href: "/u/reports", icon: FileChartColumnIncreasing, area: "reports" }] },
  {
    label: "Organization",
    items: [
      { label: "Team", href: "/u/team", icon: UserPlus, area: "team" },
      { label: "Billing", href: "/u/billing", icon: CreditCardCheck },
      { label: "Settings", href: "/u/settings", icon: Settings },
    ],
  },
];

/** Most important destinations for the mobile bottom bar (§32) */
export const mobilePrimary = ["/u/dashboard", "/u/clients", "/u/projects", "/u/ai"];

export const allNavItems = navGroups.flatMap((g) => g.items);

const AREA_BY_SEGMENT: Record<string, Area> = {
  ai: "ai",
  clients: "clients",
  projects: "projects",
  tasks: "tasks",
  documents: "documents",
  automations: "automations",
  reports: "reports",
  team: "team",
  // Platform admin: organizations are the platform's customers (purple), AI quality is AI (gold)
  organizations: "clients",
  "ai-quality": "ai",
  // Client portal: approvals are action items (tangerine, like tasks)
  approvals: "tasks",
};

/** Area for a URL: /u/projects/123 → "projects"; anything else (dashboard, billing, settings…) → "brand" */
export const areaFor = (pathname: string): Area => {
  const seg = pathname.split("/").filter(Boolean);
  // /u/<area>/… in the app; the first segment that names an area wins (also covers preview routes)
  for (const s of seg) if (AREA_BY_SEGMENT[s]) return AREA_BY_SEGMENT[s];
  return "brand";
};

/** Root hrefs like "/admin" only match exactly; others also match their sub-pages */
export const isActivePath = (pathname: string, href: string) =>
  pathname === href || (href.split("/").length > 2 && pathname.startsWith(`${href}/`));

/* ---------- Platform admin (§27) ---------- */
export const adminNavGroups: NavGroup[] = [
  { label: "Platform", items: [
    { label: "Overview", href: "/admin", icon: ChartColumnIncreasing, area: "brand" },
    { label: "Organizations", href: "/admin/organizations", icon: Building2, area: "clients" },
    { label: "AI Quality", href: "/admin/ai-quality", icon: Brain, area: "ai" },
  ] },
  { label: "Switch", items: [{ label: "Back to workspace", href: "/u/dashboard", icon: ArrowLeftRight }] },
];
export const adminMobilePrimary = ["/admin", "/admin/organizations", "/admin/ai-quality", "/u/dashboard"];

/* ---------- Client portal (§25) ---------- */
export const portalNavGroups: NavGroup[] = [
  { label: "Client portal", items: [
    { label: "Home", href: "/portal", icon: House, area: "brand" },
    { label: "Approvals", href: "/portal/approvals", icon: Stamp, area: "tasks" },
    { label: "Documents", href: "/portal/documents", icon: FileText, area: "documents" },
  ] },
];

export type ShellVariant = "app" | "admin";
export const shellNav = (variant: ShellVariant) =>
  variant === "admin"
    ? { groups: adminNavGroups, mobilePrimary: adminMobilePrimary, items: adminNavGroups.flatMap((g) => g.items) }
    : { groups: navGroups, mobilePrimary, items: allNavItems };
