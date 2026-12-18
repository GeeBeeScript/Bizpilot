import { Button, Column, Heading, Row, Section, Text } from "react-email";
import { EmailLayout } from "./EmailLayout";

interface TaskAssignmentEmailProps {
  taskTitle: string;
  orgName: string;
  /** The recipient */
  assigneeName: string;
  taskDescription?: string;
  taskProjectName: string;
  /** ISO date string */
  startDate: string;
  /** Who made the assignment (from the event's actorId) */
  assignerName?: string;
  /** e.g. "CP-14" */
  taskKey?: string;
  /** ISO date string */
  dueDate?: string;
  /** Absolute link to the task's project */
  url?: string;
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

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

export const TaskAssignmentEmail = ({ payload }: { payload: TaskAssignmentEmailProps }) => {
  const { taskTitle, orgName, assigneeName, taskDescription, taskProjectName, startDate, assignerName, taskKey, dueDate, url } = payload;
  const firstName = assigneeName.split(" ")[0];
  const by = assignerName ? `${assignerName} assigned you` : "You've been assigned";

  return (
    <EmailLayout
      preview={`${by} ${taskKey ? `${taskKey}: ` : ""}${taskTitle}`}
      footer={`You're receiving this because you're a member of ${orgName} on BizPilot and a task was assigned to you.`}
    >
      <Text className="m-0 text-[12px] font-semibold uppercase tracking-[1.2px] text-primary-blue">
        New assignment · {taskProjectName}
      </Text>
      <Heading as="h1" className="mb-0 mt-2 font-heading text-[22px] font-semibold leading-[30px] text-midnight-navy">
        {taskTitle}
      </Heading>
      <Text className="mb-0 mt-3 text-[15px] leading-[24px] text-ink">
        Hi {firstName}, {assignerName ? <><strong>{assignerName}</strong> assigned you</> : "you've been assigned"} a task in{" "}
        <strong>{orgName}</strong>.
      </Text>

      {taskDescription && (
        <Section className="mt-6 rounded-[10px] border-0 border-l-[3px] border-solid border-primary-blue bg-porcelain px-5 py-4">
          <Text className="m-0 whitespace-pre-line text-[14px] leading-[22px] text-ink">{taskDescription}</Text>
        </Section>
      )}

      <Section className="mt-6 rounded-[10px] border border-solid border-silver-slate px-5 py-4">
        {taskKey && <Detail label="Task" value={taskKey} />}
        <Detail label="Project" value={taskProjectName} />
        <Detail label="Starts" value={formatDate(startDate)} />
        {dueDate && <Detail label="Due" value={formatDate(dueDate)} />}
      </Section>

      {url && (
        <Section className="mt-8">
          <Button
            href={url}
            className="box-border rounded-[8px] bg-primary-blue px-6 py-3 text-center text-[15px] font-semibold text-white no-underline"
          >
            Open task
          </Button>
        </Section>
      )}
    </EmailLayout>
  );
};

TaskAssignmentEmail.PreviewProps = {
  payload: {
    taskTitle: "Wire the claims flow to the Harborview API",
    orgName: "The Cornucopia",
    assigneeName: "James Okafor",
    assignerName: "Priya Nair",
    taskKey: "CP-14",
    taskDescription: "Use the sandbox credentials from the shared vault.\nBlocked on the auth fix in CP-9.",
    taskProjectName: "Customer Portal",
    startDate: new Date().toISOString(),
    dueDate: new Date(Date.now() + 5 * 864e5).toISOString(),
    url: "https://bizpilot.app/u/projects/customer-portal?tab=tasks",
  },
};

export default TaskAssignmentEmail;
