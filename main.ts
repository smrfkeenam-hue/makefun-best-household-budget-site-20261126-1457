// DanaRumah — entry program (Node 22, standard library only).
// Copies app/ and screenshots/ into the output directory and writes
// dossier.json with the kit's dossier library. The output directory is a
// mount in the grader, so it is never deleted — only created and filled.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync("app", `${out}/app`, { recursive: true });
mkdirSync(`${out}/screenshots`, { recursive: true });
cpSync("screenshots", `${out}/screenshots`, { recursive: true });
writeFileSync(
  `${out}/dossier.json`,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  }),
);
