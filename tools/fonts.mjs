// Copies the ClientX type family (Inter, Inter Tight, Fragment Mono) from
// Fontsource into fonts/, so the theme serves its own fonts instead of
// calling Google Fonts. Latin and Latin Extended subsets.
//
// Run with `pnpm run build:fonts`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const fontsDir = path.join(root, "fonts");

// Fontsource package => file variant: the variable weight axis, or the one
// static weight Fragment Mono ships.
const families = {
  "@fontsource-variable/inter": "wght",
  "@fontsource-variable/inter-tight": "wght",
  "@fontsource/fragment-mono": "400",
};

fs.rmSync(fontsDir, { recursive: true, force: true });
for (const [pkg, variant] of Object.entries(families)) {
  const family = path.basename(pkg);
  const source = path.join(root, "node_modules", pkg);
  const target = path.join(fontsDir, family);
  fs.mkdirSync(target, { recursive: true });
  for (const subset of ["latin", "latin-ext"]) {
    const file = `${family}-${subset}-${variant}-normal.woff2`;
    fs.copyFileSync(path.join(source, "files", file), path.join(target, file));
  }
  fs.copyFileSync(path.join(source, "LICENSE"), path.join(target, "LICENSE"));
}

console.log(`${Object.keys(families).length} font families`);
