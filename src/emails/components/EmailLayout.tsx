import type { ReactNode } from "react";
import {
  Body,
  Column,
  Container,
  Head,
  Hr,
  Html,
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
        porcelain: "#F7F9FC",
        ink: "#172333",
        slate: "#637286",
        subtle: "#8A97A8",
        "silver-slate": "#DCE3EC",
        accent: "#E8EFF8",
      },
      fontFamily: {
        sans: ["'Instrument Sans'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Helvetica", "Arial", "sans-serif"],
        heading: ["Poppins", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Helvetica", "Arial", "sans-serif"],
        mono: ["'SFMono-Regular'", "Menlo", "Consolas", "'Liberation Mono'", "monospace"],
      },
    },
  },
};

/** Shared frame for every Managely email: wordmark, white card, footer */
export const EmailLayout = ({
  preview,
  children,
  footer,
}: {
  preview: string;
  children: ReactNode;
  /** Why the recipient got this email; shown under the card */
  footer: ReactNode;
}) => (
  <Html lang="en">
    <Tailwind config={config}>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body className="m-0 bg-porcelain px-3 py-10 font-sans text-ink">
        <Container className="mx-auto w-full max-w-[560px]">
          {/* Wordmark: table-based so it renders without images or SVG (most email clients block SVG; swap for a hosted PNG of the symbol once there is a production domain) */}
          <Section className="mb-6 px-2">
            <Row className="w-auto">
              <Column className="w-[32px]">
                <Text className="m-0 h-[32px] w-[32px] rounded-[8px] bg-deep-sapphire text-center font-heading text-[16px] font-bold leading-[32px] text-white">
                  M
                </Text>
              </Column>
              <Column className="pl-[10px]">
                <Text className="m-0 font-heading text-[22px] font-semibold leading-[32px] tracking-[-0.88px] text-deep-sapphire">
                  Managely
                </Text>
              </Column>
            </Row>
          </Section>

          <Section className="overflow-hidden rounded-[12px] border border-solid border-silver-slate bg-white">
            {/* Brand rule across the top of the card */}
            <Section className="h-[4px] bg-primary-blue" />
            <Section className="px-10 py-9">{children}</Section>
          </Section>

          <Section className="px-2 pt-6">
            <Text className="m-0 text-[12px] leading-[18px] text-subtle">{footer}</Text>
            <Hr className="my-5 border-silver-slate" />
            <Text className="m-0 text-[12px] leading-[18px] text-subtle">
              Managely · Client work, projects and your team in one place.
            </Text>
          </Section>
        </Container>
      </Body>
    </Tailwind>
  </Html>
);
