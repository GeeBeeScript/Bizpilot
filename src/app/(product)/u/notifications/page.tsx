import NotificationsPageComp from "@/app/components/pagecomponents/NotificationsPageComp";

export const metadata = { title: "Notifications" };

// No notifications backend yet, so real workspaces start empty (sample notifications live in /demo only)
const NotificationsPage = () => <NotificationsPageComp items={[]} />;

export default NotificationsPage;
