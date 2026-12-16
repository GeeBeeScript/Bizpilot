export type SearchGroup = "Clients" | "People" | "Projects" | "Tasks" | "Documents" | "Notes" | "Activity";

export type SearchResult = {
  id: string;
  group: SearchGroup;
  title: string;
  parent: string;
  meta?: string;
  status?: string;
  href: string;
};
