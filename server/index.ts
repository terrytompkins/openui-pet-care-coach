// Minimal backend: builds the system prompt from the OpenUI component library,
// streams Claude's OpenUI Lang back to the browser as plain text.
import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { library, promptOptions } from "../src/library";
import { PET_CONTEXT } from "./context";
import { scriptedReply } from "./scripted";

const SYSTEM_PROMPT = `${library.prompt(promptOptions)}\n\n${PET_CONTEXT}`;
// Live only with an explicit API key (ignores tokens inherited from other tools, e.g. a Claude Code shell).
const LIVE = Boolean(process.env.ANTHROPIC_API_KEY) && process.env.REPLAY !== "1";
const client = LIVE ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, authToken: null }) : null;

const app = express();
app.use(express.json());

app.get("/api/info", (_req, res) => res.json({ mode: LIVE ? "live" : "replay", systemPrompt: SYSTEM_PROMPT }));

app.post("/api/chat", async (req, res) => {
  const messages: Anthropic.MessageParam[] = req.body.messages;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");

  if (!client) {
    const last = String(messages.at(-1)?.content ?? "");
    for (const ch of scriptedReply(last)) {
      res.write(ch);
      await new Promise((r) => setTimeout(r, 6)); // simulate token streaming
    }
    return res.end();
  }

  try {
    const stream = client.beta.messages.stream({
      model: "claude-opus-5-5",
      max_tokens: 8000,
      output_config: { effort: "low" }, // UI generation is a simple task; keeps latency low on stage
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
    } as any);
    for await (const ev of stream as AsyncIterable<any>) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") res.write(ev.delta.text);
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") res.write(`\n# refusal: ${final.stop_details?.category ?? "unknown"}`);
    res.end();
  } catch (err) {
    console.error(err);
    if (err instanceof Anthropic.AuthenticationError) res.write("\n# error: Claude credentials rejected");
    else if (err instanceof Anthropic.RateLimitError) res.write("\n# error: rate limited, try again");
    else if (err instanceof Anthropic.APIError) res.write(`\n# error: API ${err.status}`);
    else res.write("\n# error: server error");
    res.end();
  }
});

app.listen(8787, () => console.log(`Pet Care Coach OpenUI server on :8787 (${LIVE ? "LIVE Claude" : "offline replay"} mode)`));
