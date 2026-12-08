# Pet Care Coach × OpenUI: generative UI demo

The LLM answers in **OpenUI Lang**, a compact line-by-line UI language, not in prose or JSON.
The browser renders each screen as tokens arrive. Buttons in a generated screen send the next chat turn.
All pet and clinic data is fictional (Bailey / Jordan Lee / Dr. Maya Chen, from the Pet Care Coach class materials).

## Run

```bash
npm install
npm run dev            # http://localhost:5173 (server on :8787)
```

- **Offline replay** (the default): three scripted OpenUI Lang replies are streamed character by character. It needs no key and works if the Wi-Fi fails on stage.
- **Live Claude**: `ANTHROPIC_API_KEY=sk-ant-... npm run dev`. This uses Claude Opus 5.5 at effort `low`, streams the reply, caches the system prompt, and turns on server-side refusal fallback.
  Force replay with `REPLAY=1`. The server ignores `ANTHROPIC_AUTH_TOKEN` on purpose, so it never picks up a Claude Code session token.
- `npm run validate` parses the scripted replies with OpenUI's own parser. `npm run typecheck` checks the types.

## What to show (5-minute demo script)

1. **The component library.** `src/library.tsx` holds 7 React components. Each one is a name, a Zod schema, a description and a renderer. That is the entire "contract".
2. **The system prompt is generated.** Open the *System prompt* tab. `library.prompt()` wrote the syntax rules and component signatures from those schemas. The safety rules come from Pet Care Coach.
3. **Streaming UI.** Click *"Bailey vomited again this morning."* Watch *What the LLM wrote* fill in while the screen builds top-down. `root` comes first, then the children.
4. **Interactive turn.** Tap *Not at all*. The button fires an OpenUI action, which becomes the next user message, and an emergency screen comes back.
5. **Compactness.** The footer compares the OpenUI Lang character count with the same tree as JSON (*Same UI as JSON* tab). Expect about half the size. The vendor's claim is "up to 67% fewer tokens".
6. **Guardrails are in your code.** The LLM can only use components you defined. Unknown components show up as parser errors and are not rendered. Source badges (AI-generated / clinic record / vet-approved) are enforced by the schema's `enum`.

## Files

| Path | Role |
|---|---|
| `src/library.tsx` | Component library + prompt options (the part a team owns) |
| `src/App.tsx` | Chat + `<Renderer>` + inspector panel |
| `server/index.ts` | Builds the system prompt and streams Claude (or the replay) |
| `server/scripted.ts` | Offline OpenUI Lang replies |
| `server/context.ts` | Fictional pet record |

Built on `@openuidev/react-lang` 1.3.0 (MIT, Thesys).
