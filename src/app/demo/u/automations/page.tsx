import AutomationsPageComp from "@/app/components/pagecomponents/AutomationsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { automationRuns, automations } from "@/lib/mock/automations";
import { one, type SP } from "../data";

export const metadata = { title: "Automations" };

const DemoAutomations = async ({ searchParams }: { searchParams: SP }) => (
  <AutomationsPageComp automations={automations} runs={automationRuns} demo={one((await searchParams).state) as DemoState} />
);

export default DemoAutomations;
