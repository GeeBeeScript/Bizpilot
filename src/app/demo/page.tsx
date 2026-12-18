import { redirect } from "next/navigation";
import { DEMO_HOME } from "@/lib/demo";

const DemoHome = () => redirect(DEMO_HOME);

export default DemoHome;
