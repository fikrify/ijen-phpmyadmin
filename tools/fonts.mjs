// Copies the theme's fonts (Inter, Inter Tight, JetBrains Mono) from
// Fontsource into fonts/, so the theme serves its own fonts instead of
// calling Google Fonts. Latin and Latin Extended subsets.
//
// Run with `pnpm run build:fonts`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const fontsDir = path.join(root, "fonts");

const families = ["inter", "inter-tight", "jetbrains-mono"];

fs.rmSync(fontsDir, { recursive: true, force: true });
for (const family of families) {
  const source = path.join(root, "node_modules", "@fontsource-variable", family);
  const target = path.join(fontsDir, family);
  fs.mkdirSync(target, { recursive: true });
  for (const subset of ["latin", "latin-ext"]) {
    const file = `${family}-${subset}-wght-normal.woff2`;
    fs.copyFileSync(path.join(source, "files", file), path.join(target, file));
  }
  fs.copyFileSync(path.join(source, "LICENSE"), path.join(target, "LICENSE"));
}

console.log(`${families.length} font families`);
