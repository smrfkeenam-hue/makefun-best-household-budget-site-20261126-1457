// DanaRumah — entry program (Node 22, standard library only).
// Copies app/ and screenshots/ into the output directory and writes
// dossier.json with the kit's dossier library. The output directory is a
// mount in the grader, so it is never deleted — only created and filled.
//
// Source paths resolve from this file's own directory, never from the
// working directory: the grader runs `node /bot/main.ts` from a cwd that
// is not /bot, so cwd-relative copies (cpSync("app", ...)) fail with
// ENOENT and the run exits 1. Resolving beside import.meta.url makes the
// program work from any cwd.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  }),
);
