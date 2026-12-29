import type { ReactNode } from "react";
import {
  Body,
  Button,
  Column,
  Container,
  Font,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
  pixelBasedPreset,
  type TailwindConfig,
} from "react-email";

/**
 * Brand tokens mirrored from globals.css. Email clients can't read CSS variables,
 * so the values are inlined here (keep in sync with @theme there).
 */
const config: TailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        "deep-sapphire": "#123A63",
        "midnight-navy": "#081C33",
        "primary-blue": "#2563A8",
        "primary-gold": "#C9A45C",
        "gold-ink": "#8A6A2B",
        porcelain: "#F7F9FC",
        canvas: "#EEF3F9",
        ink: "#172333",
        slate: "#637286",
        subtle: "#8A97A8",
        "silver-slate": "#DCE3EC",
        accent: "#E8EFF8",
        "hero-blue": "#E6EFFA",
        "hero-gold": "#F7EFDD",
      },
      fontFamily: {
        sans: ["'Instrument Sans'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Helvetica", "Arial", "sans-serif"],
        heading: ["Poppins", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Helvetica", "Arial", "sans-serif"],
        mono: ["'SFMono-Regular'", "Menlo", "Consolas", "'Liberation Mono'", "monospace"],
      },
    },
  },
};

/** Absolute site URL for images and links (APP_URL may be set without a scheme) */
export const siteUrl = () => {
  const raw = process.env.APP_URL || "https://managely.online";
  const withScheme = /^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`;
  return withScheme.replace(/\/$/, "");
};

/** Hero tints, like the area-coloured page headers in the app */
const TONES = {
  blue: { band: "bg-hero-blue", gradient: "linear-gradient(135deg,#E3EDFA 0%,#F2F7FD 60%,#FFFFFF 100%)", eyebrow: "text-primary-blue", dot: "bg-primary-blue" },
  gold: { band: "bg-hero-gold", gradient: "linear-gradient(135deg,#F6ECD6 0%,#FBF6EC 60%,#FFFFFF 100%)", eyebrow: "text-gold-ink", dot: "bg-primary-gold" },
} as const;

/** Primary action, styled like the app's primary button */
export const EmailButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <Section className="mt-8">
    <Button
      href={href}
      className="box-border rounded-[10px] bg-primary-blue px-[22px] py-[13px] text-center font-heading text-[14px] font-semibold leading-[20px] text-white no-underline"
    >
      {children}
    </Button>
  </Section>
);

/** Label / value rows inside a details panel */
export const EmailDetail = ({ label, value }: { label: string; value: string }) => (
  <Row className="mb-2">
    <Column className="w-[110px] align-top">
      <Text className="m-0 text-[13px] leading-[20px] text-slate">{label}</Text>
    </Column>
    <Column className="align-top">
      <Text className="m-0 text-[13px] font-semibold leading-[20px] text-ink">{value}</Text>
    </Column>
  </Row>
);

/**
 * Shared frame for every Managely email: logo, a white card with a tinted hero band
 * (eyebrow pill + title, like the app's page headers), the body, and a footer.
 */
export const EmailLayout = ({
  preview,
  eyebrow,
  title,
  tone = "blue",
  children,
  footer,
}: {
  preview: string;
  /** Small pill above the title, e.g. "Workspace invitation" */
  eyebrow?: string;
  title: ReactNode;
  tone?: keyof typeof TONES;
  children: ReactNode;
  /** Why the recipient got this email; shown under the card */
  footer: ReactNode;
}) => {
  const base = siteUrl();
  const t = TONES[tone];
  return (
    <Html lang="en">
      <Tailwind config={config}>
        <Head>
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
          {/* Clients that support web fonts (Apple Mail, iOS) get Poppins headings, served from our own domain; others fall back */}
          <Font
            fontFamily="Poppins"
            fallbackFontFamily="Helvetica"
            webFont={{ url: `${base}/fonts/Poppins-SemiBold.ttf`, format: "truetype" }}
            fontWeight={600}
            fontStyle="normal"
          />
        </Head>
        <Preview>{preview}</Preview>
        <Body className="m-0 bg-canvas px-3 py-10 font-sans text-ink">
          <Container className="mx-auto w-full max-w-[560px]">
            {/* Logo: a hosted PNG, since most email clients block SVG */}
            <Section className="mb-6 px-2">
              <Link href={base}>
                <Img src={`${base}/brand/managely-email-logo.png`} width="136" height="34" alt="Managely" className="block border-0" />
              </Link>
            </Section>

            <Section className="overflow-hidden rounded-[16px] border border-solid border-silver-slate bg-white">
              {/* Hero band: solid tint for clients without gradients, gradient where supported */}
              <Section className={`${t.band} px-8 pb-7 pt-8`} style={{ backgroundImage: t.gradient }}>
                {eyebrow && (
                  <table role="presentation" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "separate" }}>
                    <tbody>
                      <tr>
                        <td className="rounded-full border border-solid border-silver-slate bg-white px-[10px] py-[4px]">
                          <Text className={`m-0 font-heading text-[11px] font-semibold uppercase leading-[16px] tracking-[0.9px] ${t.eyebrow}`}>
                            {eyebrow}
                          </Text>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
                <Text className="mb-0 mt-3 font-heading text-[23px] font-semibold leading-[31px] tracking-[-0.3px] text-midnight-navy">
                  {title}
                </Text>
              </Section>
              <Section className="px-8 pb-9 pt-7">{children}</Section>
            </Section>

            <Section className="px-2 pt-6">
              <Text className="m-0 text-[12px] leading-[18px] text-subtle">{footer}</Text>
              <Hr className="my-5 border-silver-slate" />
              <Text className="m-0 text-[12px] leading-[18px] text-subtle">
                <Link href={base} className="font-semibold text-deep-sapphire no-underline">
                  Managely
                </Link>{" "}
                · Client work, projects and your team in one place.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};
