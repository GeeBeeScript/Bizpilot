"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "@/app/components/elements/Logo";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/app/components/ui/drawer";

/** Demo workspace: a copy of the product UI (/u) with sample data, served under /demo/u (built later) */
export const DEMO_HREF = "/demo/u/dashboard";

const links = [
  { href: "/#product", label: "Product" },
  { href: "/#ai", label: "Managely AI" },
  { href: "/security", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
];

export const MkLogo = ({ dark }: { dark?: boolean }) => (
  <Link href="/" className="mk-logo" aria-label="Managely home">
    <Logo size="app" tone={dark ? "dark" : "light"} />
  </Link>
);

/** Floating white nav bar (Clay-style); gains a shadow once the page scrolls */
const MarketingHeader = () => {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="mk-nav" data-scrolled={scrolled || undefined}>
      <div className="mk-nav-inner">
        <MkLogo />
        <nav className="mk-nav-links" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="mk-nav-link"
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mk-nav-actions">
          <Link href="/login" className="mk-nav-link mk-nav-desktop">
            Log in
          </Link>
          <Link href={DEMO_HREF} className="mk-btn mk-btn-white mk-btn-sm mk-nav-desktop">
            Try demo
          </Link>
          <Link href="/signup" className="mk-btn mk-btn-ink mk-btn-sm mk-nav-cta">
            Start free
          </Link>
          <button className="mk-nav-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <Drawer open={open} onOpenChange={setOpen} swipeDirection="down">
        <DrawerContent className="mk bg-white">
          <div className="flex items-center justify-between px-6.5 pt-2 pb-1">
            <DrawerTitle className="mk-mono text-(--mk-text-3)">Menu</DrawerTitle>
            <DrawerClose className="mk-nav-menu -mr-2.5" aria-label="Close menu">
              <X className="size-5" aria-hidden />
            </DrawerClose>
          </div>
          <nav className="flex flex-col gap-1 px-3 pb-3" aria-label="Mobile">
            {[...links, { href: DEMO_HREF, label: "Try demo" }, { href: "/login", label: "Log in" }].map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center justify-between rounded-2xl px-4.5 font-heading text-[19px] font-medium tracking-tight hover:bg-black/4"
              >
                {l.label}
                <ArrowRight className="size-5 text-(--mk-text-3)" aria-hidden />
              </Link>
            ))}
            <Link href="/signup" onClick={() => setOpen(false)} className="mk-btn mk-btn-ink mk-btn-lg mt-3">
              Start free trial
            </Link>
          </nav>
        </DrawerContent>
      </Drawer>
    </header>
  );
};

export default MarketingHeader;
