import BillingPageComp from "@/app/components/pagecomponents/BillingPageComp";
import { aiUsageBreakdown, currentPlan, invoices, plans, usage } from "@/lib/mock/organization";
import { one, type SP } from "../data";

export const metadata = { title: "Billing" };

const DemoBilling = async ({ searchParams }: { searchParams: SP }) => {
  const sp = await searchParams;
  const state = one(sp.state);
  return (
    <BillingPageComp
      plans={plans}
      current={{ ...currentPlan, paymentStatus: state === "failing" ? "failing" : currentPlan.paymentStatus }}
      usage={usage}
      aiBreakdown={aiUsageBreakdown}
      invoices={state === "empty" ? [] : invoices}
      initialTab={one(sp.tab)}
    />
  );
};

export default DemoBilling;
