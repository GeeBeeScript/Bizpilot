import { redirect } from "next/navigation";
import { authPaths } from "@/app/paths";

/** Client contacts use the normal sign-in (same Auth.js flow); after login they're routed to /portal */
const PortalLoginPage = () => redirect(authPaths.loginPage());

export default PortalLoginPage;
