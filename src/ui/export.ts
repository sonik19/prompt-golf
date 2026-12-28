import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PROJECT_URL, PUBLISHABLE_KEY } from "../stores/project.ts";
import { contentSecurityPolicy, FILES, UI_DIR } from "./server.ts";

const CLIENT = join(import.meta.dirname, "..", "..", "node_modules", "@supabase", "supabase-js");

/** Writes the site as static files for public hosting. It reads from Supabase, where users see only their own results. */
export function exportSite(outDir: string): void {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const [file] of Object.values(FILES)) copyFileSync(join(UI_DIR, file), join(outDir, file));
  copyFileSync(join(UI_DIR, "data-hosted.js"), join(outDir, "data.js"));
  const license = readFileSync(join(CLIENT, "LICENSE"), "utf8").trim();
  writeFileSync(join(outDir, "supabase.js"), `/*! @supabase/supabase-js\n${license}\n*/\n${readFileSync(join(CLIENT, "dist", "umd", "supabase.js"), "utf8")}`);
  const page = readFileSync(join(outDir, "index.html"), "utf8");
  writeFileSync(join(outDir, "index.html"), page.replace('<script type="module"', '<script defer src="/supabase.js"></script>\n    <script type="module"'));
  writeFileSync(join(outDir, "config.js"), `export const url = ${JSON.stringify(PROJECT_URL)};\nexport const key = ${JSON.stringify(PUBLISHABLE_KEY)};\n`);
  writeFileSync(join(outDir, "_headers"), `/*
  Content-Security-Policy: ${contentSecurityPolicy(PROJECT_URL)}
  X-Content-Type-Options: nosniff
`);
}

if (import.meta.main) exportSite(join(import.meta.dirname, "..", "..", "dist", "site"));
