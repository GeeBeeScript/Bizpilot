import { Section, Text } from "react-email";
import { EmailButton, EmailDetail as Detail, EmailLayout } from "./EmailLayout";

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


/** Sent by the "Notify user" automation action */
export const AutomationNotifyEmail = ({ payload }: { payload: AutomationNotifyEmailProps }) => {
  const { subject, message, recipientName, orgName, automationName, triggerLabel, recordLabel, url } = payload;
  const firstName = recipientName.split(" ")[0];

  return (
    <EmailLayout
      preview={`${subject} · ${recordLabel}`}
      footer={`You're receiving this because the "${automationName}" automation in ${orgName} on Managely notifies you.`}
      eyebrow={`Automation · ${automationName}`}
      title={subject}
    >
      <Text className="m-0 text-[15px] leading-[24px] text-ink">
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

      {url && <EmailButton href={url}>View automation</EmailButton>}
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
    url: "https://managely.online/u/automations/urgent-follow-up",
  },
};

export default AutomationNotifyEmail;
