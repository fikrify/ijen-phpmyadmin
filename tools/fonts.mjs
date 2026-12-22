// Copies the Fikrify type family (Inter, Bricolage Grotesque, JetBrains Mono)
// from Fontsource into fonts/, so the theme serves its own fonts instead of
// calling Google Fonts. Latin and Latin Extended subsets, variable weight.
//
// Run with `npm run build:fonts`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const fontsDir = path.join(root, "fonts");

// Fontsource package => file axis. Bricolage keeps its optical-size axis.
const families = {
  inter: "wght",
  "bricolage-grotesque": "opsz",
  "jetbrains-mono": "wght",
};

fs.rmSync(fontsDir, { recursive: true, force: true });
for (const [family, axis] of Object.entries(families)) {
  const source = path.join(root, "node_modules/@fontsource-variable", family);
  const target = path.join(fontsDir, family);
  fs.mkdirSync(target, { recursive: true });
  for (const subset of ["latin", "latin-ext"]) {
    const file = `${family}-${subset}-${axis}-normal.woff2`;
    fs.copyFileSync(path.join(source, "files", file), path.join(target, file));
  }
  fs.copyFileSync(path.join(source, "LICENSE"), path.join(target, "LICENSE"));
}

console.log(`${Object.keys(families).length} font families`);
