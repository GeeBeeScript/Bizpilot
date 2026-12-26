import { MODEL, openai } from "@/server/ai/client";
import { INSTRUCTIONS, scopeLine } from "@/server/ai/prompt";
import { runTool, toolSpecs, type ToolCtx } from "@/server/ai/tools";
import { requireMembershipOrNull } from "@/server/auth/session";
import { addAIMessage, getAIConversation } from "@/server/dal/ai-conversation";
import type {
  Response as OpenAIResponse,
  ResponseFunctionToolCall,
  ResponseInputItem,
} from "openai/resources/responses/responses";
import z from "zod";

export const maxDuration = 60;
const MAX_ROUNDS = 8;

export async function POST(req: Request) {
  const r = await requireMembershipOrNull();
  if (!r) return Response.json({ error: "Invalid user" }, { status: 401 });
  if (r.kind !== "internal")
    return Response.json({ error: "Not permitted" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = z
    .object({
      conversationId: z.string().min(2).max(100),
      text: z.string().min(1).max(4000),
    })
    .safeParse(body);
  if (!parsed.success)
    return Response.json({ error: "Invalid input" }, { status: 400 });

  const { conversationId, text } = parsed.data;
  const conversation = await getAIConversation(conversationId);
  if (!conversation)
    return Response.json({ error: "No conversation" }, { status: 404 });

  const ctx: ToolCtx = {
    orgId: r.activeOrgId,
    role: r.role,
    scope: { kind: conversation.scopeKind, id: conversation.scopeId },
  };

  const history: ResponseInputItem[] = conversation.messages
    .filter(
      (m) =>
        m.status !== "error" &&
        typeof m.content === "string" &&
        m.content.length > 0,
    )
    .map((m) => ({ role: m.role, content: m.content as string }));

  const input: ResponseInputItem[] = [
    {
      role: "developer",
      content: await scopeLine(conversation.scopeKind, conversation.scopeId),
    },
    ...history,
    { role: "user", content: text },
  ];

  const saved = await addAIMessage(conversationId, {
    aiMessageRole: "user",
    content: text,
    status: "done",
    citations: [],
  });
  if ("error" in saved)
    return Response.json({ error: saved.error }, { status: 404 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // After the client disconnects, enqueue throws: ignore it so saving still runs.
      const send = (e: object) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {}
      };
      const save = (content: string, status: "done" | "stopped" | "error") =>
        addAIMessage(conversationId, {
          aiMessageRole: "assistant",
          content,
          status,
          citations: [],
        });

      let full = "";
      const usage = { input: 0, cached: 0, output: 0 }; // summed across rounds; recorded in Phase 4

      try {
        let finished = false;
        for (let round = 0; round < MAX_ROUNDS; round++) {
          const events = await openai.responses.create(
            {
              model: MODEL,
              instructions: INSTRUCTIONS,
              input,
              tools: toolSpecs,
              stream: true,
            },
            { signal: req.signal },
          );

          let completed: OpenAIResponse | null = null;
          const calls: ResponseFunctionToolCall[] = [];
          for await (const ev of events) {
            if (ev.type === "response.output_text.delta") {
              full += ev.delta;
              send({ type: "text", delta: ev.delta });
            } else if (
              ev.type === "response.output_item.done" &&
              ev.item.type === "function_call"
            ) {
              calls.push(ev.item);
            } else if (ev.type === "response.completed") {
              completed = ev.response;
            }
          }
          if (!completed) throw new Error("Stream ended without response.completed");

          usage.input += completed.usage?.input_tokens ?? 0;
          usage.cached += completed.usage?.input_tokens_details?.cached_tokens ?? 0;
          usage.output += completed.usage?.output_tokens ?? 0;

          if (calls.length === 0) {
            finished = true;
            break;
          }

          // The model's own turn first (its function_call items), then one output per call_id.
          input.push(...(completed.output as ResponseInputItem[]));
          for (const c of calls) {
            send({ type: "tool", name: c.name });
            input.push({
              type: "function_call_output",
              call_id: c.call_id,
              output: await runTool(c.name, c.arguments, ctx),
            });
          }
        }

        if (!finished) {
          const note = "I couldn't finish that. Try a narrower question.";
          full += (full ? "\n\n" : "") + note;
          send({ type: "text", delta: note });
        }

        const msg = await save(full, "done");
        send({ type: "done", messageId: "error" in msg ? null : msg.id });
      } catch (error) {
        // The 200 and headers are already sent, so all we can do is save and send an event.
        if (req.signal.aborted) {
          await save(full, "stopped");
        } else {
          console.error("[ai] chat failed", error);
          await save(full, "error");
          send({ type: "error", message: "Something went wrong. Please try again." });
        }
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
    },
  });
}
