import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const { version } = readJson(join(root, "package.json"));
const manifest = readJson(join(root, "theme.json"));

function cli(pkg, command) {
  const manifestUrl = import.meta.resolve(`${pkg}/package.json`);
  return fileURLToPath(new URL(readJson(new URL(manifestUrl)).bin[command], manifestUrl));
}

const tailwind = cli("@tailwindcss/cli", "tailwindcss");
const rtlcss = cli("rtlcss", "rtlcss");
const run = (script, ...args) => execFileSync(process.execPath, [script, ...args], {
  cwd: root,
  stdio: "inherit",
});

for (const [mode, name, entry, preview] of [
  ["light", "Ranu Light", "tailwind/theme-light.css", "screenshots/screen-light.png"],
  ["dark", "Ranu Dark", "tailwind/theme.css", "screen.png"],
]) {
  const output = join(root, "dist", `ranu-${mode}`);
  const css = join(output, "css", "theme.css");
  rmSync(output, { recursive: true, force: true });
  mkdirSync(join(output, "css"), { recursive: true });

  run(tailwind, "-i", entry, "-o", css, "--minify");
  run(rtlcss, css, join(output, "css", "theme.rtl.css"));

  for (const asset of ["fonts", "img", "jquery", "LICENSE", "THIRD-PARTY-LICENSES"]) {
    cpSync(join(root, asset), join(output, asset), { recursive: true });
  }
  cpSync(join(root, preview), join(output, "screen.png"));
  writeFileSync(join(output, "theme.json"), JSON.stringify({
    ...manifest,
    name,
    version,
    description: `Ranu's ${mode} theme for phpMyAdmin`,
  }, null, 4) + "\n");
  console.log(`Built ${name} in dist/ranu-${mode}`);
}
