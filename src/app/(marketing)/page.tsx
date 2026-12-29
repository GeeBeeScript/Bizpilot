import { HomePage } from "@/app/components/marketing/HomeSections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Managely · The client workspace built for AI", absoluteTitle: true, path: "/" });

const Page = () => <HomePage />;

export default Page;
