import type { Metadata } from "next";
import "./globals.css";
import { poppins, instrumentSans, geistMono, fraunces, spaceMono } from "./ui/fonts";
import AppProviders from "@/app/components/providers/AppProviders";

/** APP_URL may be set without a scheme (e.g. "localhost:3000"); URL() needs one */
const siteUrl = () => {
  const raw = process.env.APP_URL || "https://managely.online";
  return new URL(/^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`);
};

const description =
  "Clients, projects, documents and automations in one workspace, with an AI assistant that answers from your own records and asks before it acts.";

export const metadata: Metadata = {
  // Absolute base for link-preview URLs (og:image, og:url); APP_URL is the live domain in production
  metadataBase: siteUrl(),
  applicationName: "Managely",
  title: { default: "Managely", template: "%s · Managely" },
  description,
  openGraph: {
    type: "website",
    siteName: "Managely",
    locale: "en_US",
    url: "/",
    title: "Managely · The client workspace built for AI",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Managely · The client workspace built for AI",
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${instrumentSans.variable} ${geistMono.variable} ${fraunces.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
