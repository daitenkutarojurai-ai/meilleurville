// `next dev`, plus one repair (HQ-100). On a slow disk, Next can finish its first scan of app/ with
// only « / » in its list of routes, and never scans again: every other page then answers 404.
// Next writes that list to .next/dev/types/routes.d.ts. While it holds a single route, we touch
// app/page.tsx (its date, not its content), which makes Next read the whole folder again.
// The check never stops: on 2026-12-30 one repair was not enough, the list fell back to one page.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, statSync, utimesSync } from "node:fs";

const LIST = ".next/dev/types/routes.d.ts";
const PAGE = "app/page.tsx";
const started = Date.now();
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
});

let tries = 0;
const timer = setInterval(() => {
  // A list older than this start belongs to the previous run.
  if (!existsSync(LIST) || statSync(LIST).mtimeMs < started) return;
  const routes = /type AppRoutes = (.*)/.exec(readFileSync(LIST, "utf8"))?.[1] ?? "";
  if (routes.includes("|") || tries >= 20) return;
  tries += 1;
  console.log("[dev] Next only found one page, asking it to scan app/ again.");
  const now = new Date();
  utimesSync(PAGE, now, now);
}, 4000);

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => {
  clearInterval(timer);
  process.exit(code ?? 0);
});
