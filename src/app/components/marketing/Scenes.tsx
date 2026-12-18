import { CircleCheck, FileText, FolderKanban, Mail, Sparkles, UserGroup, Workflow, Zap } from "lucide-react";
import { Ball, Pill, Ring, Shadow } from "./Shapes";
import { Board, Bolt, Calendar, ClientBadge, ContractDoc, Envelope, Folder, Gear, IconToken as Token, TaskTile } from "./Objects";
import { Arch } from "./Shapes";
import { CompanionTip } from "./Companion";

/**
 * Feature-panel stages: clay-style work objects on a warm studio backdrop, one small product
 * card, an app-icon token, and the AI companion chiming in. Rendered inside .mk-stage
 * (direct children are absolutely positioned).
 */

const UICard = ({ children, style }: { children: React.ReactNode; style: React.CSSProperties }) => (
  <div className="z-10 rounded-2xl bg-white/95 p-3.5 text-[12.5px] shadow-[inset_0_0_0_1px_var(--mk-line),var(--mk-shadow-lg)] backdrop-blur" style={style}>
    {children}
  </div>
);

const Tip = (props: React.ComponentProps<typeof CompanionTip>) => <CompanionTip {...props} className="z-20" />;

const ProjectsScene = () => (
  <>
    <Shadow w={260} style={{ left: "6%", bottom: "10%" }} />
    <Board size={250} className="mk-bob-slow" style={{ left: "6%", bottom: "14%" }} />
    <TaskTile size={120} tone="blue" className="mk-bob" style={{ left: "44%", bottom: "48%", ["--r" as string]: "-4deg" }} />
    <TaskTile size={96} tone="mint" done={false} style={{ left: "52%", bottom: "34%", transform: "rotate(6deg)" }} />
    <Shadow w={110} style={{ right: "8%", bottom: "9%" }} />
    <Calendar size={96} tone="peach" day="14" style={{ right: "10%", bottom: "12%" }} />
    <Token className="z-10" icon={FolderKanban} color="#1f5596" style={{ left: "8%", top: "10%" }} />
    <UICard style={{ right: "6%", top: "8%", width: 210 }}>
      <p className="font-mono text-[10px] text-(--mk-text-3)">WEB-38</p>
      <p className="mt-0.5 font-medium text-(--mk-text-1)">Build pricing page</p>
      <p className="mt-2 inline-flex h-5 items-center rounded-full bg-[#e3eefa] px-2 text-[11px] font-medium text-[#1f5596]">In progress · due today</p>
    </UICard>
    <Tip text="WEB-38 blocks launch. Move the review to Thursday?" thinking={["Checking the timeline…"]} style={{ left: "5%", top: "26%" }} />
  </>
);

const DocumentsScene = () => (
  <>
    <Shadow w={190} style={{ left: "12%", bottom: "9%" }} />
    <ContractDoc size={170} className="mk-bob-slow" style={{ left: "13%", bottom: "12%", ["--r" as string]: "-5deg" }} />
    <Pill length={100} thickness={24} tone="peach" style={{ left: "58%", bottom: "26%", transform: "rotate(48deg)" }} />
    <Ring size={120} tone="peach" className="mk-bob" style={{ left: "49%", bottom: "33%" }} />
    <Shadow w={120} style={{ right: "6%", bottom: "9%" }} />
    <Folder size={120} tone="blue" style={{ right: "7%", bottom: "12%" }} />
    <Token className="z-10" icon={FileText} color="#ac4719" style={{ left: "8%", top: "10%" }} />
    <UICard style={{ right: "6%", top: "8%", width: 226 }}>
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#80612a]"><Sparkles className="size-3" aria-hidden /> Found in MSA.pdf, p.4</p>
      <p className="mt-1 font-medium text-(--mk-text-1)">Contract renews 28 Feb 2027</p>
      <p className="mt-0.5 text-(--mk-text-3)">60-day notice period</p>
    </UICard>
    <Tip text="I pulled 3 key dates from this contract." thinking={["Reading MSA.pdf…", "Checking clauses…"]} style={{ left: "5%", top: "24%" }} />
  </>
);

const AutomationsScene = () => (
  <>
    <Pill length={280} thickness={34} tone="cream" style={{ left: "-6%", top: "40%", transform: "rotate(10deg)" }} />
    <Pill length={260} thickness={34} tone="cream" style={{ right: "-8%", top: "62%", transform: "rotate(-10deg)" }} />
    <Ball size={40} tone="blue" style={{ left: "14%", top: "34%" }} />
    <Ball size={40} tone="peach" style={{ right: "26%", top: "56%" }} />
    <Bolt size={86} className="mk-bob" style={{ left: "30%", top: "22%", ["--r" as string]: "8deg" }} />
    <Shadow w={170} style={{ left: "34%", bottom: "6%" }} />
    <Gear size={150} tone="mint" className="mk-bob-slow" style={{ left: "35%", bottom: "9%" }} />
    <Gear size={78} tone="blue" style={{ left: "62%", bottom: "11%" }} />
    <Envelope size={90} tone="blue" className="mk-bob" style={{ left: "6%", bottom: "12%", ["--r" as string]: "-6deg" }} />
    <Token className="z-10" icon={Workflow} color="#11705a" style={{ left: "8%", top: "10%" }} />
    <UICard style={{ right: "6%", top: "8%", width: 200 }}>
      <p className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-wider text-[#11705a] uppercase"><Zap className="size-3" aria-hidden /> Trigger</p>
      <p className="font-medium text-(--mk-text-1)">Task overdue</p>
      <div className="my-1.5 ml-1.5 h-3 w-px bg-[#9fd9bf]" />
      <p className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-wider text-[#11705a] uppercase"><Mail className="size-3" aria-hidden /> Action</p>
      <p className="font-medium text-(--mk-text-1)">Email the project lead</p>
    </UICard>
    <Tip text="Add a step that sends the client an update too?" thinking={["Reviewing this flow…"]} style={{ right: "5%", top: "40%" }} />
  </>
);

const PortalScene = () => (
  <>
    <Shadow w={250} style={{ left: "6%", bottom: "9%" }} />
    <Arch size={250} style={{ left: "6%", bottom: "12%" }} />
    <ClientBadge size={78} tone="lilac" className="mk-bob" style={{ left: "22%", bottom: "17%" }} />
    <Shadow w={110} style={{ right: "12%", bottom: "9%" }} />
    <ContractDoc size={86} style={{ right: "14%", bottom: "12%", transform: "rotate(7deg)" }} />
    <TaskTile size={88} tone="lilac" className="mk-bob-slow" style={{ right: "34%", bottom: "40%" }} />
    <Token className="z-10" icon={UserGroup} color="#4f3fb5" style={{ left: "8%", top: "10%" }} />
    <UICard style={{ right: "6%", top: "8%", width: 216 }}>
      <p className="flex items-center gap-2 font-medium text-(--mk-text-1)">
        <span className="grid size-6 place-items-center rounded-md bg-[#f1eefc] text-[#4f3fb5]"><FileText className="size-3.5" aria-hidden /></span>
        Homepage design v3
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-[#11705a]"><CircleCheck className="size-3.5" aria-hidden /> Approved by Dana · Meridian</p>
    </UICard>
    <Tip text="Dana approved. Shall I unlock the build milestone?" thinking={["Checking approvals…"]} style={{ left: "5%", top: "26%" }} />
  </>
);

export const scenes = {
  projects: ProjectsScene,
  documents: DocumentsScene,
  automations: AutomationsScene,
  portal: PortalScene,
};
