import { Heading, Section, Text } from "react-email";
import { EmailLayout } from "./EmailLayout";

interface OtpEmailProps {
  code: string;
  minutes: number;
}

export const OtpEmail = ({ code, minutes }: OtpEmailProps) => (
  <EmailLayout
    preview={`${code} is your BizPilot verification code`}
    footer="You received this email because this address was used to sign in to or create a BizPilot account. If it wasn't you, no action is needed; your account stays secure."
  >
    <Heading as="h1" className="m-0 font-heading text-[22px] font-semibold leading-[30px] text-midnight-navy">
      Your verification code
    </Heading>
    <Text className="mb-0 mt-3 text-[15px] leading-[24px] text-slate">
      Enter this code on the BizPilot verification screen to continue.
    </Text>

    <Section className="my-7 rounded-[10px] border border-solid border-silver-slate bg-porcelain py-5 text-center">
      <Text className="m-0 font-mono text-[34px] font-semibold leading-[40px] tracking-[10px] text-midnight-navy">
        {code}
      </Text>
    </Section>

    <Text className="m-0 text-[14px] leading-[22px] text-ink">
      This code expires in{" "}
      <strong>
        {minutes} minute{minutes === 1 ? "" : "s"}
      </strong>{" "}
      and can be used once.
    </Text>
    <Text className="mb-0 mt-4 text-[13px] leading-[20px] text-slate">
      BizPilot will never ask you to share this code. Don&apos;t forward it to anyone, including someone who says they work for BizPilot.
    </Text>
  </EmailLayout>
);

OtpEmail.PreviewProps = { code: "482915", minutes: 2 } satisfies OtpEmailProps;

export default OtpEmail;
