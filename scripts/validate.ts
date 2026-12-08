import { createParser } from "@openuidev/react-lang";
import { library } from "../src/library";
import { SCRIPTED, FALLBACK } from "../server/scripted";
const parse = createParser(library.toJSONSchema(), library.root) as any;
let bad = 0;
for (const r of [...SCRIPTED.map((s) => s.response), FALLBACK]) {
  const res = parse.parse ? parse.parse(r) : parse(r);
  const errs = res?.meta?.errors ?? res?.errors ?? [];
  console.log(errs.length ? `ERR ${JSON.stringify(errs).slice(0, 400)}` : `ok (${res?.root?.typeName ?? Object.keys(res ?? {}).join(",")})`);
  if (errs.length) bad++;
}
process.exit(bad);
