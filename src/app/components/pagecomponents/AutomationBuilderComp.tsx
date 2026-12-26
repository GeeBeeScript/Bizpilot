"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { useEdgesState, useNodesState, type Edge } from "@xyflow/react";
import { AnimatePresence, motion } from "motion/react";
import {
  History,
  Info,
  Library,
  Play,
  Save,
  Settings2,
  Trash2,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { Switch } from "@/app/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Drawer, DrawerContent, DrawerTitle } from "@/app/components/ui/drawer";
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
import { PageContainer } from "@/app/components/generalUIcomp/PageHeader";
import { SectionCard } from "@/app/components/generalUIcomp/SectionCard";
import { Chip } from "@/app/components/generalUIcomp/Chips";
import { Field, SidePanel } from "@/app/components/generalUIcomp/SidePanel";
import {
  LoadingButton,
  useSubmit,
} from "@/app/components/generalUIcomp/LoadingButton";
import { StepProgress, type Step } from "@/app/components/loaders/StepProgress";
import {
  WorkflowCanvas,
  kindMeta,
  type FlowNode,
  type RunState,
} from "@/app/components/elements/automations/WorkflowCanvas";
import { NodePalette } from "@/app/components/elements/automations/NodePalette";
import { RunHistory } from "@/app/components/elements/automations/RunHistory";
import { StepSettings } from "@/app/components/elements/automations/StepSettings";
import {
  createAutomationAction,
  deleteAutomationAction,
  setAutomationActiveAction,
  updateAutomationAction,
} from "@/app/components/demo/actions";
import { PageCrumbs } from "@/context/breadcrumbContext";
import { useOrgOptions } from "@/context/orgOptionsContext";
import { defaultConfig, describeNode, graphToRule, isTriggerKey } from "@/lib/automation-flow";
import { createAutomationSchema } from "@/lib/schemas/automations";
import { isDemoPath } from "@/lib/demo";
import { timeAgo } from "@/lib/date";
import { notify } from "@/lib/notify";
import type { Automation, AutomationNodeKind, AutomationRun } from "@/types";

const toFlow = (a: Automation) => ({
  nodes: a.nodes.map<FlowNode>((n) => ({
    id: n.id,
    type: "step",
    position: n.position,
    data: { kind: n.kind, type: n.type, label: n.label, detail: n.detail, config: n.config },
  })),
  edges: a.edges.map<Edge>((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
  })),
});

/** Breadth-first order from the trigger — used to animate test runs */
const runOrder = (nodes: FlowNode[], edges: Edge[]) => {
  const start = nodes.find((n) => n.data.kind === "trigger");
  if (!start) return [];
  const order: string[] = [];
  const queue = [start.id];
  while (queue.length) {
    const id = queue.shift()!;
    if (order.includes(id)) continue;
    order.push(id);
    edges.filter((e) => e.source === id).forEach((e) => queue.push(e.target));
  }
  return order;
};

type Props = {
  automation: Automation;
  runs: AutomationRun[];
  isNew?: boolean;
  /** Owners and admins edit; everyone else sees the workflow read-only */
  canManage?: boolean;
};

const hasError = (r: unknown): r is { error: string } =>
  !!r && typeof r === "object" && "error" in r;

/** Automation builder + detail (§18.2–18.4) */
const AutomationBuilderComp = ({ automation, runs, isNew, canManage = true }: Props) => {
  const router = useRouter();
  const initial = toFlow(automation);
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(
    initial.nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initial.edges);
  const [name, setName] = useState(automation.name);
  const [description, setDescription] = useState(automation.description);
  const [active, setActive] = useState(automation.active);
  const [tab, setTab] = useState("workflow");
  const [configId, setConfigId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [testSteps, setTestSteps] = useState<Step[] | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { submitting, submit } = useSubmit();
  const counter = useRef(500);

  const configNode = nodes.find((n) => n.id === configId) ?? null;
  const hasTrigger = nodes.some((n) => n.data.kind === "trigger");
  const triggerType = nodes.find((n) => n.data.kind === "trigger")?.data.type;
  const trigger = triggerType && isTriggerKey(triggerType) ? triggerType : undefined;

  // id → name for step summaries ("Notify Priya Nair", "Project is Customer Portal")
  const { members, projects, clients } = useOrgOptions();
  const names = useMemo(
    () =>
      Object.fromEntries([
        ...members.map((m) => [m.id, m.name]),
        ...projects.map((p) => [p.id, p.name]),
        ...clients.map((c) => [c.id, c.name]),
      ]),
    [members, projects, clients],
  );

  /** Saves a step's settings and refreshes its card title + summary */
  const configure = (id: string, type: string, config?: Record<string, unknown>) =>
    setNodes((ns) =>
      ns.map((n) =>
        n.id === id
          ? { ...n, data: { ...n.data, type, config, ...describeNode(n.data.kind, type, config, names) } }
          : n,
      ),
    );
  const onConfigure = useCallback((id: string) => setConfigId(id), []);

  const addNode = (item: {
    kind: AutomationNodeKind;
    type: string;
    label: string;
  }) => {
    counter.current += 1;
    const x =
      Math.max(0, ...nodes.map((n) => n.position.x)) + (nodes.length ? 300 : 0);
    setNodes((ns) => [
      ...ns,
      {
        id: `n${counter.current}`,
        type: "step",
        position: { x, y: 120 },
        data: (() => {
          const config = defaultConfig(item.kind, item.type, trigger);
          return { ...item, config, ...describeNode(item.kind, item.type, config, names) };
        })(),
      },
    ]);
    setPaletteOpen(false);
    notify.success(`${item.label} added`);
  };

  const setRunState = (states: Record<string, RunState | undefined>) =>
    setNodes((ns) =>
      ns.map((n) => ({ ...n, data: { ...n.data, runState: states[n.id] } })),
    );

  const testRun = () => {
    const order = runOrder(nodes, edges);
    if (order.length < 2)
      return notify.warning(
        "Add a trigger and at least one connected step first",
      );
    const label = (id: string) =>
      nodes.find((n) => n.id === id)?.data.label ?? id;
    order.forEach((_, i) =>
      setTimeout(() => {
        const st: Record<string, RunState> = {};
        order.forEach(
          (id, j) => (st[id] = j < i ? "done" : j === i ? "active" : "pending"),
        );
        setRunState(st);
        setTestSteps(
          order.map((id, j) => ({
            label: label(id),
            state: j < i ? "done" : j === i ? "active" : "pending",
          })),
        );
      }, i * 850),
    );
    setTimeout(() => {
      setRunState(Object.fromEntries(order.map((id) => [id, "done" as const])));
      setTestSteps(order.map((id) => ({ label: label(id), state: "done" })));
      notify.success("Test run succeeded", {
        description: `${order.length} steps · no real records were changed`,
      });
    }, order.length * 850);
  };

  const clearRun = () => {
    setRunState({});
    setTestSteps(null);
  };

  const toggleActive = async (v: boolean) => {
    setActive(v);
    if (isNew) return; // saved with the rest on Create
    const res = await setAutomationActiveAction(automation.id, v);
    if (hasError(res)) {
      setActive(!v);
      return notify.error("Couldn't change the automation", { description: res.error });
    }
    notify.success(v ? "Automation activated" : "Automation paused", { description: name });
  };

  /** Canvas → rule → zod, with messages that name the step to fix */
  const buildPayload = () => {
    const graph = graphToRule(nodes, edges);
    if (!graph.ok) {
      if (graph.nodeId) setConfigId(graph.nodeId);
      return { error: graph.error };
    }
    const payload = { name: name.trim(), description: description.trim() || undefined, active, ...graph.rule };
    const parsed = createAutomationSchema.safeParse(payload);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const [group, index] = issue.path as [string, number | undefined];
      const kind = group === "conditions" ? "condition" : group === "actions" ? "action" : null;
      const stepIds = graph.order.filter((id) => nodes.find((n) => n.id === id)?.data.kind === kind);
      const stepId = kind && index !== undefined ? stepIds[index] : undefined;
      const step = nodes.find((n) => n.id === stepId);
      if (stepId) setConfigId(stepId);
      const where = group === "name" ? "Name: " : step ? `${step.data.label}: ` : "";
      return { error: where + (group === "name" ? "use 2–100 characters" : issue.message) };
    }
    return { payload: parsed.data };
  };

  const save = () =>
    submit(async () => {
      const built = buildPayload();
      // The demo saves nothing, so it skips straight to the guarded action
      if ("error" in built && !isDemoPath()) {
        notify.warning("Can't save yet", { description: built.error });
        return;
      }
      const payload = "payload" in built ? built.payload : { name, description, active };
      const res = isNew
        ? await createAutomationAction(payload)
        : await updateAutomationAction(automation.id, payload);
      if (hasError(res)) {
        notify.error(isNew ? "Couldn't create the automation" : "Couldn't save the automation", { description: res.error });
        return;
      }
      notify.success(isNew ? "Automation created" : "Automation saved", { description: name });
      if (isNew && res && typeof res === "object" && "id" in res) router.replace(`/u/automations/${res.id}`);
      else router.refresh();
    });

  const remove = async () => {
    const res = await deleteAutomationAction(automation.id);
    if (hasError(res)) return notify.error("Couldn't delete the automation", { description: res.error });
    notify.success("Automation deleted", { description: name });
    router.push("/u/automations");
  };

  return (
    <PageContainer className="space-y-5">
      <PageCrumbs
        items={[
          { label: "Automations", href: "/u/automations" },
          { label: name || "Untitled automation" },
        ]}
      />

      {/* Compact hero: the canvas below needs the height */}
      <div className="bp-hero relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Automation name"
            placeholder="Untitled automation"
            readOnly={!canManage}
            className="w-full rounded-md bg-transparent font-heading text-xl font-semibold tracking-tight text-heading outline-none hover:bg-card/60 focus-visible:bg-card/80 focus-visible:ring-2 focus-visible:ring-area/40 md:text-[1.4rem]"
          />
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Chip tone={active ? "success" : "neutral"} dot>
              {active ? "Active" : "Paused"}
            </Chip>
            <span className="flex items-center gap-1">
              <Zap className="size-3.5" />{" "}
              {nodes.find((n) => n.data.kind === "trigger")?.data.label ??
                "No trigger yet"}
            </span>
            {automation.lastRun && (
              <span>· Last run {timeAgo(automation.lastRun)}</span>
            )}
            {!isNew && (
              <span>
                · {automation.successCount} succeeded ·{" "}
                <span className={automation.failureCount ? "text-danger" : ""}>
                  {automation.failureCount} failed
                </span>
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-1.5 text-sm">
            <Switch
              checked={active}
              onCheckedChange={toggleActive}
              disabled={!canManage}
              aria-label="Automation active"
            />{" "}
            {active ? "On" : "Off"}
          </label>
          <Button variant="outline" onClick={testRun}>
            <Play /> Test run
          </Button>
          {canManage && (
            <LoadingButton loading={submitting} onClick={save}>
              <Save /> {isNew ? "Create" : "Save"}
            </LoadingButton>
          )}
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
        <TabsList>
          <TabsTrigger value="workflow">
            <Workflow /> Workflow
          </TabsTrigger>
          <TabsTrigger value="runs">
            <History /> Run history{" "}
            <span className="tabular text-xs text-subtle">{runs.length}</span>
          </TabsTrigger>
          <TabsTrigger value="config">
            <Settings2 /> Configuration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflow">
          <div className={`relative grid h-[calc(100dvh-var(--topbar-h)-15rem)] min-h-[30rem] gap-3 ${canManage ? "lg:grid-cols-[15rem_minmax(0,1fr)]" : ""}`}>
            {canManage && (
              <aside
                className="glass hidden overflow-y-auto rounded-xl scrollbar-thin lg:block"
                aria-label="Step library"
              >
                <NodePalette onAdd={addNode} hasTrigger={hasTrigger} />
              </aside>
            )}
            <div className="surface relative overflow-hidden rounded-xl">
              <WorkflowCanvas
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                setNodes={setNodes}
                setEdges={setEdges}
                onConfigure={onConfigure}
                readOnly={!canManage}
              />

              {nodes.length === 0 && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="glass max-w-xs rounded-xl p-5 text-center">
                    <Zap
                      className="mx-auto mb-2 size-6 text-info"
                      aria-hidden
                    />
                    <p className="font-heading text-sm font-semibold text-heading">
                      Start with a trigger
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Drag a trigger from the library, then connect conditions,
                      actions and AI steps.
                    </p>
                  </div>
                </div>
              )}

              {canManage && (
                <Button
                  variant="outline"
                  size="sm"
                  className="glass-strong elev-2 absolute top-3 left-3 lg:hidden"
                  onClick={() => setPaletteOpen(true)}
                >
                  <Library /> Add step
                </Button>
              )}

              <AnimatePresence>
                {testSteps && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="glass-strong elev-3 absolute right-3 bottom-3 w-60 rounded-lg p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold text-heading">
                        Test run
                      </p>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={clearRun}
                        aria-label="Close test run"
                      >
                        <X />
                      </Button>
                    </div>
                    <StepProgress steps={testSteps} kind="automation" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {canManage
              ? "Runs top to bottom: one trigger, then conditions (all must match), then actions in order. Connect the steps in a single line · double-click a step to configure · Delete removes the selection."
              : "View only. Owners and admins can change automations."}
          </p>
        </TabsContent>

        <TabsContent value="runs">
          <RunHistory runs={runs} />
        </TabsContent>

        <TabsContent value="config">
          <div className="grid max-w-4xl gap-4">
            <SectionCard title="Details">
              <div className="grid gap-3">
                <Field label="Name" htmlFor="a-name">
                  <Input
                    id="a-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9"
                  />
                </Field>
                <Field label="Description" htmlFor="a-desc">
                  <Textarea
                    id="a-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={200}
                    readOnly={!canManage}
                    rows={2}
                  />
                </Field>
              </div>
            </SectionCard>
            <SectionCard title="How runs work">
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  "Each time the trigger fires, the workflow checks its conditions against the record as it is at that moment.",
                  "Actions run in order. A failed action is retried up to 3 times with backoff before the run is marked failed.",
                  "Changes made by an automation never start another automation, so workflows can't loop.",
                  "Every run, including skipped ones, is listed in Run history.",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-subtle" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </SectionCard>
            {!isNew && canManage && (
              <SectionCard
                title="Danger zone"
                className="ring-1 ring-danger/25"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Deleting removes the workflow and its run history. This
                    can&apos;t be undone.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 /> Delete automation
                  </Button>
                </div>
              </SectionCard>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Mobile palette */}
      <Drawer
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        swipeDirection="down"
      >
        <DrawerContent className="bg-card elev-4">
          <DrawerTitle className="px-4 pt-3 font-heading text-sm font-semibold">
            Add a step
          </DrawerTitle>
          <div className="overflow-y-auto">
            <NodePalette onAdd={addNode} hasTrigger={hasTrigger} />
          </div>
        </DrawerContent>
      </Drawer>

      {/* Configure step */}
      <SidePanel
        open={!!configNode}
        onOpenChange={(o) => !o && setConfigId(null)}
        eyebrow={configNode && kindMeta[configNode.data.kind].label}
        title={configNode?.data.label ?? ""}
        footer={
          <Button
            onClick={() => setConfigId(null)}
          >
            Done
          </Button>
        }
      >
        {configNode && (
          <StepSettings
            key={configNode.id}
            kind={configNode.data.kind}
            type={configNode.data.type}
            config={configNode.data.config}
            trigger={trigger}
            disabled={!canManage}
            onChange={(type, config) => configure(configNode.id, type, config)}
          />
        )}
      </SidePanel>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The workflow and {runs.length} runs will be permanently deleted.
              Records it created are not affected.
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

export default AutomationBuilderComp;
