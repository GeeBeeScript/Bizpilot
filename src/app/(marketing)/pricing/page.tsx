import { Pricing } from "@/app/components/marketing/PricingSections";
import { FinalCTA } from "@/app/components/marketing/HomeSections";
import { plans } from "@/lib/mock/organization";
import { comparisonGroups, faqs } from "@/lib/mock/marketing";

export const metadata = { title: "Pricing" };

const PricingPage = () => (
  <>
    <Pricing plans={plans} groups={comparisonGroups} faqs={faqs} />
    <FinalCTA />
  </>
);

export default PricingPage;
