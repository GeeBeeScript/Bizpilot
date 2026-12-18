import AIAssistantComp from "@/app/components/pagecomponents/AIAssistantComp";
import { conversations } from "@/lib/mock/ai";
import { one, type SP } from "../data";

export const metadata = { title: "AI Assistant" };

const DemoAI = async ({ searchParams }: { searchParams: SP }) => {
  const sp = await searchParams;
  return <AIAssistantComp conversations={one(sp.state) === "empty" ? [] : conversations} initialPrompt={one(sp.q)} />;
};

export default DemoAI;
