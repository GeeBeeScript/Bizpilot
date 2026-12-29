import type { Organization, Person } from "@/types";

export const currentUser: Person = {
  id: "u-sarah",
  name: "Sarah Chen",
  initials: "SC",
  email: "sarah@haldenrowe.studio",
  role: "Operations Lead",
  online: true,
};

export const currentOrg: Organization = {
  id: "org-halden",
  name: "Halden & Rowe",
  initials: "HR",
  plan: "Growth",
};

export const organizations: Organization[] = [
  currentOrg,
  { id: "org-labs", name: "Halden & Rowe Labs", initials: "HL", plan: "Starter" },
];

export const people: Record<string, Person> = {
  sarah: currentUser,
  james: { id: "u-james", name: "James Okafor", initials: "JO", role: "Lead Engineer", email: "james@haldenrowe.studio", online: true },
  priya: { id: "u-priya", name: "Priya Nair", initials: "PN", role: "Project Manager", email: "priya@haldenrowe.studio", online: true },
  alex: { id: "u-alex", name: "Alex Morgan", initials: "AM", role: "Product Designer", email: "alex@haldenrowe.studio" },
  maya: { id: "u-maya", name: "Maya Lopez", initials: "ML", role: "Account Manager", email: "maya@haldenrowe.studio", online: true },
  daniel: { id: "u-daniel", name: "Daniel Kowalski", initials: "DK", role: "Backend Engineer", email: "daniel@haldenrowe.studio" },
  tom: { id: "u-tom", name: "Tom Becker", initials: "TB", role: "QA Engineer", email: "tom@haldenrowe.studio" },
  // External collaborators
  michael: { id: "x-michael", name: "Michael Brennan", initials: "MB", role: "Product Owner", email: "m.brennan@ashcombemutual.com", external: { company: "Ashcombe Mutual" } },
  elena: { id: "x-elena", name: "Elena Rossi", initials: "ER", role: "Head of Digital", email: "elena@pellhamcroft.com", external: { company: "Pellham & Croft" } },
  david: { id: "x-david", name: "David Mensah", initials: "DM", role: "Finance Director", email: "d.mensah@varnellfreight.com", external: { company: "Varnell Freight" } },
  linda: { id: "x-linda", name: "Linda Park", initials: "LP", role: "VP Operations", email: "l.park@ashcombemutual.com", external: { company: "Ashcombe Mutual" } },
  raj: { id: "x-raj", name: "Raj Patel", initials: "RP", role: "IT Security Lead", email: "raj.patel@ashcombemutual.com", external: { company: "Ashcombe Mutual" } },
  marco: { id: "x-marco", name: "Marco Silva", initials: "MS", role: "E-commerce Lead", email: "marco@pellhamcroft.com", external: { company: "Pellham & Croft" } },
  ana: { id: "x-ana", name: "Ana Ferreira", initials: "AF", role: "COO", email: "a.ferreira@brackwellhaulage.com", external: { company: "Brackwell Haulage" } },
  grace: { id: "x-grace", name: "Grace Obi", initials: "GO", role: "Logistics Manager", email: "g.obi@varnellfreight.com", external: { company: "Varnell Freight" } },
};
