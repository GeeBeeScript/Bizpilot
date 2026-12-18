"use client";

/**
 * Drop-in replacements for next/link and next/navigation's useRouter/usePathname, used across the
 * product UI so the same components work under /u (real app) and /demo/u (public demo).
 *
 * Outside the demo they behave exactly like Next's own. Inside the demo:
 * - links and router calls to "/u/…" are sent to "/demo/u/…"
 * - usePathname() reports the "/u/…" path, so active states, breadcrumbs and tabs keep working
 * - router.refresh() is a no-op (there's no server data to refetch; local edits stay put)
 */
import NextLink from "next/link";
import { usePathname as useNextPathname, useRouter as useNextRouter } from "next/navigation";
import { useMemo, type ComponentProps } from "react";
import { demoBaseOf, withBase } from "@/lib/demo";

/** "/demo" inside the demo workspace, "" in the real app */
export const useProductBase = () => demoBaseOf(useNextPathname());

export const usePathname = () => {
  const pathname = useNextPathname();
  const base = demoBaseOf(pathname);
  return base ? pathname.slice(base.length) || "/" : pathname;
};

type Router = ReturnType<typeof useNextRouter>;

export const useRouter = (): Router => {
  const router = useNextRouter();
  const base = useProductBase();
  return useMemo(
    () =>
      base
        ? {
            ...router,
            push: (href, opts) => router.push(withBase(base, href), opts),
            replace: (href, opts) => router.replace(withBase(base, href), opts),
            prefetch: (href, opts) => router.prefetch(withBase(base, href), opts),
            refresh: () => {},
          }
        : router,
    [router, base],
  );
};

const Link = ({ href, ...props }: ComponentProps<typeof NextLink>) => {
  const base = useProductBase();
  const to =
    !base ? href
    : typeof href === "string" ? withBase(base, href)
    : href.pathname ? { ...href, pathname: withBase(base, href.pathname) }
    : href;
  return <NextLink href={to} {...props} />;
};

export default Link;
