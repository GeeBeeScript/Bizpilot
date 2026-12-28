"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/app/components/shell/AppLink";
import {
  BrainCircuit,
  Ellipsis,
  Eye,
  EyeOff,
  FileClock,
  Info,
  RotateCw,
  Sparkles,
  Upload,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { PageContainer } from "@/app/components/generalUIcomp/PageHeader";
import { Chip, DocumentStatusChip } from "@/app/components/generalUIcomp/Chips";
import { PersonLabel } from "@/app/components/generalUIcomp/UserAvatar";
import { ActivityFeed } from "@/app/components/generalUIcomp/ActivityFeed";
import { StepProgress, type Step } from "@/app/components/loaders/StepProgress";
import { DocumentPreview } from "@/app/components/elements/documents/DocumentPreview";
import { DocumentAIPanel } from "@/app/components/elements/documents/DocumentAIPanel";
import { FilePreview } from "@/app/components/elements/documents/FilePreview";
import { useRefreshWhileProcessing } from "@/app/components/elements/documents/useRefreshWhileProcessing";
import { ScopedAIChat } from "@/app/components/elements/ai/ScopedAIChat";
import { deleteDocumentAction } from "@/actions/document-actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { FileTypeIcon } from "@/app/components/elements/documents/DocumentRow";
import { PageCrumbs } from "@/context/breadcrumbContext";
import { useQuickCreate } from "@/context/quickCreateContext";
import { formatLongDate, timeAgo } from "@/lib/date";
import { notify } from "@/lib/notify";
import type {
  ActivityItem,
  DocumentItem,
  DocumentPage,
  DocumentVersion,
} from "@/types";

const STAGES = ["Upload", "Extract text", "Analyze", "Index", "Ready"];
const idx: Record<DocumentItem["status"], number> = {
  uploading: 0,
  processing: 2,
  indexing: 3,
  ready: 5,
  failed: 2,
};
const steps = (d: DocumentItem): Step[] =>
  STAGES.map((label, i) => ({
    label,
    state:
      d.status === "failed" && i === 2
        ? "failed"
        : i < idx[d.status]
          ? "done"
          : i === idx[d.status]
            ? "active"
            : "pending",
  }));

const Row = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-3 py-2 text-sm">
    <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right">{children}</dd>
  </div>
);

type Props = {
  doc: DocumentItem;
  pages: DocumentPage[];
  versions: DocumentVersion[];
  activity: ActivityItem[];
  projectId?: string;
  clientId?: string;
  /** Real app: preview the stored file, real delete, document-scoped AI chat. The demo leaves it off. */
  live?: boolean;
};

/** Document detail / viewer (§17.4–17.5) */
const DocumentViewerComp = ({
  doc: initial,
  pages,
  versions,
  activity,
  projectId,
  clientId,
  live,
}: Props) => {
  const { openCreate } = useQuickCreate();
  const router = useRouter();
  const [doc, setDoc] = useState(initial);
  // A refresh (e.g. indexing finished) brings new server data: adopt it over local edits
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setDoc(initial);
  }
  const [tab, setTab] = useState(initial.indexed ? "ai" : "details");
  const [confirmDelete, setConfirmDelete] = useState(false);
  useRefreshWhileProcessing([doc]);

  const remove = async () => {
    const res = await deleteDocumentAction(doc.id);
    if (res && "error" in res) return notify.error(res.error ?? "Couldn't delete the document");
    notify.success("Document deleted");
    router.push(projectId ? `/u/projects/${projectId}?tab=documents` : "/u/documents");
  };

  return (
    <PageContainer className="space-y-5">
      <PageCrumbs
        items={[
          { label: "Documents", href: "/u/documents" },
          { label: doc.name },
        ]}
      />

      {/* Compact hero: the viewer below needs the height */}
      <div className="mg-hero relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <FileTypeIcon type={doc.kind} className="size-11 [&_svg]:size-5" />
          <div className="min-w-0">
            <h1 className="truncate font-heading text-lg font-semibold text-heading md:text-xl">
              {doc.name}
            </h1>
            <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {clientId ? (
                <Link
                  href={`/u/clients/${clientId}`}
                  className="hover:text-primary"
                >
                  {doc.clientName}
                </Link>
              ) : (
                doc.clientName
              )}
              {doc.projectName && (
                <>
                  /{" "}
                  {projectId ? (
                    <Link
                      href={`/u/projects/${projectId}`}
                      className="hover:text-primary"
                    >
                      {doc.projectName}
                    </Link>
                  ) : (
                    doc.projectName
                  )}
                </>
              )}
              · {doc.size} · v{versions[0]?.version ?? 1}
              <DocumentStatusChip status={doc.status} />
              {doc.indexed && (
                <Chip tone="ai" icon={Sparkles}>
                  AI indexed
                </Chip>
              )}
              {doc.clientVisible ? (
                <Chip tone="success" icon={Eye}>
                  Client visible
                </Chip>
              ) : (
                <Chip icon={EyeOff}>Internal</Chip>
              )}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {doc.status === "failed" && (
            <Button
              variant="outline"
              onClick={() => {
                setDoc({ ...doc, status: "processing" });
                notify.info("Reprocessing started");
              }}
            >
              <RotateCw /> Retry processing
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => {
              const prev = doc;
              setDoc({ ...doc, clientVisible: !doc.clientVisible });
              notify.success(
                doc.clientVisible ? "Hidden from client" : "Shared with client",
                { onUndo: () => setDoc(prev) },
              );
            }}
          >
            {doc.clientVisible ? <EyeOff /> : <Eye />}{" "}
            {doc.clientVisible ? "Hide from client" : "Share with client"}
          </Button>
          <Button onClick={() => openCreate("document", { projectId })}>
            <Upload /> New version
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" aria-label="More">
                  <Ellipsis />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() =>
                  navigator.clipboard
                    .writeText(window.location.href)
                    .then(() => notify.success("Link copied"))
                    .catch(() => notify.error("Couldn't copy the link"))
                }
              >
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => notify.info("Rename")}>
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() =>
                  live ? setConfirmDelete(true) : notify.warning("Deleting requires confirmation")
                }
              >
                Delete…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="h-[calc(100dvh-var(--topbar-h)-12rem)] min-h-[32rem]">
          {live ? (
            <FilePreview doc={doc} />
          ) : (
            <DocumentPreview pages={pages} name={doc.name} />
          )}
        </div>

        <aside className="surface flex min-h-0 flex-col rounded-xl xl:h-[calc(100dvh-var(--topbar-h)-12rem)]">
          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as string)}
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <TabsList className="px-3">
              <TabsTrigger value="ai">
                <BrainCircuit className="text-ai" /> AI
              </TabsTrigger>
              <TabsTrigger value="details">
                <Info /> Details
              </TabsTrigger>
              <TabsTrigger value="versions">
                <FileClock /> Versions
              </TabsTrigger>
            </TabsList>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 scrollbar-thin">
              <TabsContent value="ai">
                {live ? (
                  <ScopedAIChat
                    scope={{ kind: "document", label: doc.name, id: doc.id }}
                    suggestions={["Summarize this document", "What are the key dates?", "List the requirements"]}
                    className="h-[calc(100dvh-var(--topbar-h)-17rem)] min-h-[24rem]"
                  />
                ) : (
                  <DocumentAIPanel doc={doc} />
                )}
              </TabsContent>
              <TabsContent value="details" className="space-y-5">
                <dl className="divide-y divide-border/70">
                  <Row label="Uploaded by">
                    <PersonLabel
                      person={doc.uploadedBy}
                      subtitle={doc.uploadedBy.external?.company}
                    />
                  </Row>
                  <Row label="Client">{doc.clientName}</Row>
                  <Row label="Project">{doc.projectName ?? "—"}</Row>
                  <Row label="Upload date">
                    {formatLongDate(doc.uploadedAt)}
                  </Row>
                  <Row label="Size">{doc.size}</Row>
                  <Row label="AI indexed">
                    {doc.indexed ? (
                      <Chip tone="ai" icon={Sparkles}>
                        Indexed
                      </Chip>
                    ) : (
                      <Chip>Not yet</Chip>
                    )}
                  </Row>
                </dl>
                <div>
                  <p className="mb-2 text-xs font-semibold text-heading">
                    Processing
                  </p>
                  <StepProgress steps={steps(doc)} />
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold text-heading">
                    Activity
                  </p>
                  <ActivityFeed items={activity} variant="timeline" />
                </div>
              </TabsContent>
              <TabsContent value="versions">
                <ol className="space-y-2">
                  {versions.map((v, i) => (
                    <li
                      key={v.version}
                      className="rounded-lg p-3 ring-1 ring-border"
                    >
                      <div className="flex items-center gap-2">
                        <span className="tabular grid size-7 place-items-center rounded-md bg-muted text-xs font-semibold text-heading">
                          v{v.version}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-heading">{v.note}</p>
                          <p className="text-xs text-muted-foreground">
                            {v.uploadedBy.name} · {timeAgo(v.uploadedAt)}
                          </p>
                        </div>
                        <DocumentStatusChip status={v.status} />
                      </div>
                      <div className="mt-2 flex gap-1.5 pl-9">
                        <Button
                          size="xs"
                          variant="outline"
                          disabled={i === 0}
                          onClick={() => notify.info(`Opening v${v.version}`)}
                        >
                          Open
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          disabled={i === 0}
                          onClick={() =>
                            notify.info(`Comparing v${v.version} with current`)
                          }
                        >
                          Compare with current
                        </Button>
                      </div>
                    </li>
                  ))}
                </ol>
              </TabsContent>
            </div>
          </Tabs>
        </aside>
      </div>
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
            <AlertDialogDescription>
              “{doc.name}” and its AI index will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={remove}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  );
};

export default DocumentViewerComp;
