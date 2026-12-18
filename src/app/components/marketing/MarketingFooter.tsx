import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MkLogo } from "./MarketingHeader";

const cols = [
  { title: "Product", links: [{ label: "Clients & projects", href: "/#projects" }, { label: "Documents", href: "/#documents" }, { label: "BizPilot AI", href: "/#ai" }, { label: "Automations", href: "/#automations" }, { label: "Client portal", href: "/#portal" }] },
  { title: "Company", links: [{ label: "Pricing", href: "/pricing" }, { label: "Security", href: "/security" }, { label: "Contact", href: "mailto:hello@bizpilot.app" }] },
  { title: "Resources", links: [{ label: "Documentation", href: "/docs" }, { label: "Help center", href: "/help" }, { label: "Log in", href: "/login" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }] },
];

/** Dark footer band with an oversized wordmark (LaunchDarkly-style weight, Clay-style warmth) */
const MarketingFooter = () => (
  <footer className="mk-dark mt-auto overflow-hidden pt-20">
    <div className="mk-container">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <MkLogo dark />
          <p className="mt-5 max-w-xs text-(--mk-text-2)">
            The client operations workspace, with an AI assistant that asks before it acts.
          </p>
          <Link href="/signup" className="mk-btn mk-btn-light mt-7">
            Start free trial <ArrowRight className="mk-arrow" aria-hidden />
          </Link>
        </div>
        <nav className="grid grid-cols-2 gap-8 sm:grid-cols-4" aria-label="Footer">
          {cols.map((c) => (
            <div key={c.title}>
              <h2 className="mk-mono text-(--mk-text-3)">{c.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[0.95rem] text-(--mk-text-2) transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-(--mk-line) pt-6 text-sm text-(--mk-text-3)">
        <p>© {new Date().getFullYear()} BizPilot. All rights reserved.</p>
        <p>EU and US data regions · AES-256 at rest</p>
      </div>
    </div>
    <p aria-hidden className="mk-footer-word mt-6 text-center">
      BizPilot
    </p>
  </footer>
);

export default MarketingFooter;
