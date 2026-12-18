import NotificationsPageComp from "@/app/components/pagecomponents/NotificationsPageComp";
import { notifications } from "@/lib/mock/activity";
import { one, type SP } from "../data";

export const metadata = { title: "Notifications" };

const DemoNotifications = async ({ searchParams }: { searchParams: SP }) => (
  <NotificationsPageComp items={one((await searchParams).state) === "empty" ? [] : notifications} />
);

export default DemoNotifications;
