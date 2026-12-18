import "@/app/components/marketing/marketing.css";
import "@/app/components/marketing/art.css";
import MarketingHeader from "@/app/components/marketing/MarketingHeader";
import MarketingFooter from "@/app/components/marketing/MarketingFooter";
import { NotFoundSection } from "@/app/components/marketing/NotFoundSection";

/**
 * Root 404: handles every unmatched URL plus notFound() calls that no nearer not-found.tsx catches
 * (e.g. an unknown marketing slug). It renders inside the root layout only, so it brings the public
 * site's shell (header, footer, styles) itself. /u and /admin keep their own in-app not-found pages.
 */
const NotFound = () => (
  <div className="mk flex min-h-dvh flex-1 flex-col">
    <title>Page not found · BizPilot</title>
    <MarketingHeader />
    <main id="main" className="flex-1">
      <NotFoundSection />
    </main>
    <MarketingFooter />
  </div>
);

export default NotFound;
