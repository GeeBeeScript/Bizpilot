import { Section, Text } from "react-email";
import { EmailLayout } from "./EmailLayout";

interface OtpEmailProps {
  code: string;
  minutes: number;
}

/** Sign-in / sign-up code. Digits sit in separate boxes, like the app's code input. */
export const OtpEmail = ({ code, minutes }: OtpEmailProps) => (
  <EmailLayout
    preview={`${code} is your Managely verification code`}
    eyebrow="Verification"
    title="Your verification code"
    footer="You received this email because this address was used to sign in to or create a Managely account. If it wasn't you, no action is needed; your account stays secure."
  >
    <Text className="m-0 text-[15px] leading-[24px] text-slate">
      Enter this code on the Managely verification screen to continue.
    </Text>

    <Section className="my-7">
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "separate", borderSpacing: "6px 0", margin: "0 -6px" }}>
        <tbody>
          <tr>
            {code.split("").map((d, i) => (
              <td
                key={i}
                className="h-[52px] w-[40px] rounded-[10px] border border-solid border-silver-slate bg-porcelain text-center align-middle font-heading text-[24px] font-semibold text-midnight-navy"
              >
                {d}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </Section>

    <Text className="m-0 text-[14px] leading-[22px] text-ink">
      This code expires in{" "}
      <strong>
        {minutes} minute{minutes === 1 ? "" : "s"}
      </strong>{" "}
      and can be used once.
    </Text>
    <Section className="mt-5 rounded-[10px] bg-accent px-4 py-3">
      <Text className="m-0 text-[13px] leading-[20px] text-deep-sapphire">
        Managely will never ask you to share this code. Don&apos;t forward it to anyone, including someone who says they work for Managely.
      </Text>
    </Section>
  </EmailLayout>
);

OtpEmail.PreviewProps = { code: "482915", minutes: 2 } satisfies OtpEmailProps;

export default OtpEmail;
