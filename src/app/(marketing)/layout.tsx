import "@/app/components/marketing/marketing.css";
import "@/app/components/marketing/art.css";
import MarketingHeader from "@/app/components/marketing/MarketingHeader";
import MarketingFooter from "@/app/components/marketing/MarketingFooter";
import { RevealObserver } from "@/app/components/marketing/RevealObserver";

/** Public website shell: Clay-led light pages with dark bands (see marketing.css) */
const MarketingLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="mk flex flex-col">
    <MarketingHeader />
    <main id="main">{children}</main>
    <MarketingFooter />
    <RevealObserver />
  </div>
);

export default MarketingLayout;
