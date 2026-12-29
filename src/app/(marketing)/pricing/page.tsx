import { Pricing } from "@/app/components/marketing/PricingSections";
import { FinalCTA } from "@/app/components/marketing/HomeSections";
import { plans } from "@/lib/mock/organization";
import { comparisonGroups, faqs } from "@/lib/mock/marketing";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Pricing",
  description: "Simple plans for client-work teams. Every plan starts with a 14-day free trial, no card required.",
  path: "/pricing",
});

const PricingPage = () => (
  <>
    <Pricing plans={plans} groups={comparisonGroups} faqs={faqs} />
    <FinalCTA />
  </>
);

export default PricingPage;
