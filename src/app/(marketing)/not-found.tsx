import { NotFoundSection } from "@/app/components/marketing/NotFoundSection";

/** notFound() inside the public site (e.g. an unknown /[slug]): the marketing layout already
 *  provides the header and footer, so only the 404 content renders here. */
const MarketingNotFound = () => (
  <>
    <title>Page not found · Managely</title>
    <NotFoundSection />
  </>
);

export default MarketingNotFound;
