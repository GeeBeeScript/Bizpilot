"use client";

import Link from "next/link";
import { signOutHandler } from "@/actions/auth-actions";
import { usePathname, useRouter } from "next/navigation";
import { Eye, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import LogoIcon from "@/app/components/elements/LogoIcon";
import { ClientLogo } from "@/app/components/generalUIcomp/ClientLogo";
import { UserAvatar } from "@/app/components/generalUIcomp/UserAvatar";
import { ThemeSwitcher } from "@/app/components/shell/ThemeSwitcher";
import { areaFor, portalNavGroups } from "@/app/components/shell/nav";
import "@/app/components/marketing/art.css";
import { cn } from "@/lib/utils";
import type { Client, Person } from "@/types";

const nav = portalNavGroups.flatMap((g) => g.items);
const isActive = (pathname: string, href: string) =>
  href === "/portal" ? pathname === "/portal" : pathname.startsWith(href);

/**
 * Client portal shell (§25). Feels like Managely but deliberately narrower: no sidebar,
 * the client's own name leads, and a scope note makes the limited view obvious.
 */
const PortalShell = ({
  viewer,
  client,
  provider,
  pending,
  children,
}: {
  viewer: Person;
  client: Pick<Client, "name" | "initials" | "tone">;
  provider: string;
  pending: number;
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="app-canvas mk-art min-h-screen">
      <header className="sticky top-0 z-30 border-b border-sidebar-border bg-topbar backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 md:px-6">
          <Link href="/portal" className="flex min-w-0 items-center gap-3">
            <ClientLogo client={client} />
            <span className="min-w-0">
              <span className="block truncate font-heading text-sm font-semibold text-heading">
                {client.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                with {provider}
              </span>
            </span>
          </Link>
          <nav
            aria-label="Portal"
            className="ml-4 hidden items-center gap-1 font-nav text-sm md:flex"
          >
            {nav.map((n) => {
              const active = isActive(pathname, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-area={n.area}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group/pn relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-[background-color,color,transform] duration-150 active:scale-[0.97]",
                    active
                      ? "bg-area-chip text-area-ink dark:bg-area-soft"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  <n.icon className="size-4 text-area transition-transform duration-150 group-hover/pn:scale-110" aria-hidden />
                  {n.label}
                  {n.href === "/portal/approvals" && pending > 0 && (
                    <span className="tabular ml-0.5 rounded-md bg-area/16 px-1.5 text-[0.65rem] font-semibold text-area-ink">
                      {pending}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[0.7rem] text-muted-foreground lg:flex">
              <LogoIcon size={14} /> Powered by Managely
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    aria-label="Account menu"
                  >
                    <UserAvatar person={viewer} size="default" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-foreground">
                    <span className="block font-medium">{viewer.name}</span>
                    <span className="block font-normal text-muted-foreground">
                      {viewer.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/portal/profile")}
                >
                  <UserRound /> Profile & security
                </DropdownMenuItem>
                <div className="px-1.5 py-1.5">
                  <ThemeSwitcher />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => signOutHandler()}
                >
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <nav
          aria-label="Portal mobile"
          className="flex gap-1 overflow-x-auto px-4 pb-2 text-sm md:hidden"
        >
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              data-area={n.area}
              aria-current={isActive(pathname, n.href) ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 transition-transform active:scale-[0.97]",
                isActive(pathname, n.href) ? "bg-area-chip text-area-ink dark:bg-area-soft" : "text-muted-foreground",
              )}
            >
              <n.icon className="size-3.5 text-area" aria-hidden /> {n.label}
              {n.href === "/portal/approvals" && pending > 0 && (
                <span className="tabular rounded-md bg-area/16 px-1 text-[0.65rem] font-semibold text-area-ink">{pending}</span>
              )}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-4 pt-4 md:px-6">
        <p className="flex items-center gap-2 rounded-xl bg-card/70 px-3 py-2 text-xs text-muted-foreground ring-1 ring-border backdrop-blur-sm">
          <Eye className="size-3.5 text-info" aria-hidden /> You&apos;re seeing
          what {provider} shares with {client.name}. Internal notes, budgets and
          team tasks aren&apos;t visible here.
        </p>
      </div>
      {/* data-area gives each portal section its colour (Approvals tangerine, Documents red, projects blue) */}
      <main data-area={areaFor(pathname)} className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div key={pathname} className="mg-page-in">{children}</div>
      </main>
    </div>
  );
};

export default PortalShell;
