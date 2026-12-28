import { Button, Column, Heading, Row, Section, Text } from "react-email";
import { EmailLayout } from "./EmailLayout";

interface AutomationNotifyEmailProps {
  /** The email subject, set in the automation */
  subject: string;
  /** Optional note written in the automation */
  message?: string;
  recipientName: string;
  orgName: string;
  automationName: string;
  /** e.g. "When a task is completed" */
  triggerLabel: string;
  /** The record that fired it, e.g. "CP-14 · Wire the claims flow" */
  recordLabel: string;
  /** Absolute link to the automation */
  url?: string;
}

const Detail = ({ label, value }: { label: string; value: string }) => (
  <Row className="mb-2">
    <Column className="w-[110px] align-top">
      <Text className="m-0 text-[13px] leading-[20px] text-slate">{label}</Text>
    </Column>
    <Column className="align-top">
      <Text className="m-0 text-[13px] font-semibold leading-[20px] text-ink">{value}</Text>
    </Column>
  </Row>
);

/** Sent by the "Notify user" automation action */
export const AutomationNotifyEmail = ({ payload }: { payload: AutomationNotifyEmailProps }) => {
  const { subject, message, recipientName, orgName, automationName, triggerLabel, recordLabel, url } = payload;
  const firstName = recipientName.split(" ")[0];

  return (
    <EmailLayout
      preview={`${subject} · ${recordLabel}`}
      footer={`You're receiving this because the "${automationName}" automation in ${orgName} on Managely notifies you.`}
    >
      <Text className="m-0 text-[12px] font-semibold uppercase tracking-[1.2px] text-primary-blue">
        Automation · {automationName}
      </Text>
      <Heading as="h1" className="mb-0 mt-2 font-heading text-[22px] font-semibold leading-[30px] text-midnight-navy">
        {subject}
      </Heading>
      <Text className="mb-0 mt-3 text-[15px] leading-[24px] text-ink">
        Hi {firstName}, an automation in <strong>{orgName}</strong> ran and asked us to let you know.
      </Text>

      {message && (
        <Section className="mt-6 rounded-[10px] border-0 border-l-[3px] border-solid border-primary-blue bg-porcelain px-5 py-4">
          <Text className="m-0 whitespace-pre-line text-[14px] leading-[22px] text-ink">{message}</Text>
        </Section>
      )}

      <Section className="mt-6 rounded-[10px] border border-solid border-silver-slate px-5 py-4">
        <Detail label="Trigger" value={triggerLabel} />
        <Detail label="Record" value={recordLabel} />
      </Section>

      {url && (
        <Section className="mt-8">
          <Button
            href={url}
            className="box-border rounded-[8px] bg-primary-blue px-6 py-3 text-center text-[15px] font-semibold text-white no-underline"
          >
            View automation
          </Button>
        </Section>
      )}
    </EmailLayout>
  );
};

AutomationNotifyEmail.PreviewProps = {
  payload: {
    subject: "An urgent task was completed",
    message: "Check the deliverable before Friday's client call.",
    recipientName: "Priya Nair",
    orgName: "The Cornucopia",
    automationName: "Urgent task follow-up",
    triggerLabel: "When a task is completed",
    recordLabel: "CP-14 · Wire the claims flow to the Harborview API",
    url: "https://managely.app/u/automations/urgent-follow-up",
  },
};

export default AutomationNotifyEmail;
