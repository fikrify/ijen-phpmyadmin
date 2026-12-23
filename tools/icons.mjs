// Generates the Ijen icon set from Tabler, preferring filled glyphs.
//
// - tailwind/base/icons.css: every phpMyAdmin `.ic_*` icon class as a CSS mask, so
//   icons take their colour from the theme tokens in light and dark mode.
// - img/tabler/*.svg: the Tabler sources those masks use.
// - img/**: the image files phpMyAdmin references by path are rewritten with
//   the same Tabler glyphs (SVG, or PNG at the original pixel size). The
//   designer's PNGs also get SVG twins that icons.css swaps in, so they stay
//   sharp on high-density screens.
//
// Run with `pnpm run build:icons`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tablerDir = path.join(root, "node_modules/@tabler/icons/icons");
const imgDir = path.join(root, "img");
const outlineIcons = new Set(["refresh", "logout"]);
const tablerPath = (name) => path.join(tablerDir, outlineIcons.has(name) ? "outline" : "filled", `${name}.svg`);

// Tones map to theme tokens for masks and to the same fixed colours for image
// files, which cannot read CSS variables. [mask colour, file colour]
const tones = {
  muted: ["var(--color-fg-2)", "#a6a6a6"],
  subtle: ["var(--color-fg-3)", "#878787"],
  accent: ["var(--color-blue-text)", "#47b5ff"],
  mysql: ["var(--color-brand-mysql)", "#3e9bd2"],
  pink: ["var(--color-pink)", "#ff5caa"],
  success: ["var(--color-green)", "#2bd67b"],
  danger: ["var(--color-red)", "#ff5263"],
  warning: ["var(--color-yellow)", "#ffc233"],
};

// phpMyAdmin icon class (without `ic_`) => [Tabler filled icon, tone].
const classes = {
  asc_order: ["caret-up", "muted"],
  b_bookmark: ["bookmark", "accent"],
  b_browse: ["compass", "muted"],
  b_calendar: ["calendar", "muted"],
  b_chart: ["chart-pie", "muted"],
  b_close: ["square-rounded-x", "muted"],
  b_column_add: ["columns-2", "success"],
  b_comment: ["message", "muted"],
  b_dbstatistics: ["chart-area-line", "muted"],
  b_deltbl: ["trash-x", "danger"],
  b_docs: ["book", "muted"],
  b_docsql: ["file-code", "muted"],
  b_drop: ["trash", "danger"],
  b_edit: ["pencil", "muted"],
  b_empty: ["backspace", "danger"],
  b_engine: ["engine", "muted"],
  b_event_add: ["calendar-event", "success"],
  b_events: ["calendar-event", "muted"],
  b_export: ["file-upload", "muted"],
  b_favorite: ["star", "warning"],
  b_find_replace: ["replace", "muted"],
  b_firstpage: ["player-skip-back", "muted"],
  b_ftext: ["file-text", "muted"],
  b_globe: ["globe", "muted"],
  b_group: ["stack-2", "muted"],
  b_help: ["help-circle", "muted"],
  b_home: ["home", "muted"],
  b_import: ["file-download", "muted"],
  b_index: ["list-details", "muted"],
  b_index_add: ["list-details", "success"],
  b_inline_edit: ["pencil", "muted"],
  b_insrow: ["table-row", "success"],
  b_lastpage: ["player-skip-forward", "muted"],
  b_left: ["caret-left", "muted"],
  b_minus: ["square-minus", "subtle"],
  b_more: ["caret-down", "muted"],
  b_move: ["direction-arrows", "muted"],
  b_newdb: ["database", "success"],
  b_newtbl: ["table", "success"],
  b_nextpage: ["player-track-next", "muted"],
  b_no_favorite: ["star", "subtle"],
  b_pdfdoc: ["file-description", "muted"],
  b_plugin: ["puzzle", "muted"],
  b_plus: ["square-plus", "subtle"],
  b_prevpage: ["player-track-prev", "muted"],
  b_primary: ["key", "warning"],
  b_print: ["receipt", "muted"],
  b_props: ["layout-list", "muted"],
  b_relations: ["relation-one-to-many", "muted"],
  b_rename: ["writing", "muted"],
  b_report: ["report-analytics", "muted"],
  b_right: ["caret-right", "muted"],
  b_routine_add: ["function", "success"],
  b_routines: ["function", "muted"],
  b_save: ["device-floppy", "muted"],
  b_saveimage: ["photo", "muted"],
  b_sbrowse: ["eye-table", "muted"],
  b_sdb: ["database", "mysql"],
  b_search: ["search", "muted"],
  b_select: ["filter", "muted"],
  b_snewtbl: ["table", "success"],
  b_spatial: ["map", "muted"],
  b_sql: ["code-circle", "muted"],
  b_sqldoc: ["book-2", "muted"],
  b_sqlhelp: ["lifebuoy", "muted"],
  b_table_add: ["table", "success"],
  b_tblanalyse: ["analyze", "muted"],
  b_tblexport: ["file-upload", "muted"],
  b_tblimport: ["file-download", "muted"],
  b_tblops: ["settings", "muted"],
  b_tbloptimize: ["sparkles", "muted"],
  b_tipp: ["bulb", "warning"],
  b_trigger_add: ["flag", "success"],
  b_triggers: ["flag", "muted"],
  b_undo: ["arrow-left-circle", "muted"],
  b_unique: ["circle-key", "muted"],
  b_usradd: ["user", "success"],
  b_usrcheck: ["user-square-rounded", "muted"],
  b_usrdrop: ["user", "danger"],
  b_usredit: ["user", "muted"],
  b_usrlist: ["user-square-rounded", "muted"],
  b_versions: ["versions", "muted"],
  b_view: ["layers-union", "pink"],
  b_view_add: ["layers-union", "success"],
  b_views: ["layers-union", "pink"],
  centralColumns: ["table-column", "muted"],
  centralColumns_add: ["table-column", "success"],
  centralColumns_delete: ["table-column", "danger"],
  col_drop: ["caret-down", "muted"],
  console: ["terminal-2", "muted"],
  database: ["database", "mysql"],
  db_drop: ["database", "danger"],
  eye: ["eye", "muted"],
  eye_grey: ["eye", "subtle"],
  hide: ["eyeglass", "subtle"],
  item: ["point", "subtle"],
  lightbulb: ["bulb", "warning"],
  lightbulb_off: ["bulb", "subtle"],
  more: ["dots", "muted"],
  new_data: ["file-plus", "muted"],
  new_data_hovered: ["file-plus", "accent"],
  new_data_selected: ["file-plus", "accent"],
  new_data_selected_hovered: ["file-plus", "accent"],
  new_struct: ["layout-2", "muted"],
  new_struct_hovered: ["layout-2", "accent"],
  new_struct_selected: ["layout-2", "accent"],
  new_struct_selected_hovered: ["layout-2", "accent"],
  normalize: ["wand", "muted"],
  pause: ["player-pause", "muted"],
  php_sym: ["code-circle-2", "accent"],
  play: ["player-play", "muted"],
  s_asc: ["caret-up", "muted"],
  s_asci: ["typeface", "muted"],
  s_attention: ["alert-triangle", "warning"],
  s_cancel: ["circle-x", "danger"],
  s_cancel2: ["circle-x", "subtle"],
  s_cog: ["settings", "muted"],
  s_collapseall: ["square-minus", "muted"],
  s_db: ["database", "mysql"],
  s_desc: ["caret-down", "muted"],
  s_error: ["alert-circle", "danger"],
  s_fulltext: ["article", "muted"],
  s_host: ["server", "muted"],
  s_info: ["info-circle", "accent"],
  s_lang: ["message-language", "muted"],
  s_link: ["link", "muted"],
  s_lock: ["lock", "muted"],
  s_loggoff: ["logout", "muted"],
  s_notice: ["info-square-rounded", "warning"],
  s_okay: ["circle-check", "success"],
  s_partialtext: ["align-box-left-middle", "muted"],
  s_passwd: ["lock-square-rounded", "muted"],
  s_process: ["settings-automation", "muted"],
  s_really: ["alert-octagon", "danger"],
  s_reload: ["refresh", "muted"],
  s_replication: ["copy", "muted"],
  s_rights: ["shield-check", "muted"],
  s_sortable: ["caret-up-down", "muted"],
  s_status: ["dashboard", "muted"],
  s_success: ["circle-check", "success"],
  s_sync: ["cloud-data-connection", "muted"],
  s_tbl: ["table", "accent"],
  s_theme: ["palette", "muted"],
  s_top: ["square-rounded-arrow-up", "muted"],
  s_unlink: ["link", "danger"],
  s_unlock: ["lock", "success"],
  s_vars: ["adjustments", "muted"],
  s_views: ["layers-union", "pink"],
  show: ["eye", "muted"],
  "window-new": ["app-window", "muted"],
};

// Disabled twins (`bd_*`) reuse their base glyph at reduced opacity.
const disabled = ["browse", "deltbl", "drop", "edit", "empty", "export", "firstpage", "ftext", "index",
  "insrow", "lastpage", "nextpage", "prevpage", "primary", "routine_add", "sbrowse", "select", "spatial", "unique"];
for (const name of disabled) classes[`bd_${name}`] = [...classes[`b_${name}`], "disabled"];

// Sizes the original sheet gave a few icons.
const sizes = { b_sdb: [10, 10], item: [9, 9], more: [13, 16], s_really: [11, 11] };

// Image files phpMyAdmin references by path (templates, JS and SCSS) and the
// files behind the original icon classes => [Tabler filled icon, tone].
const files = {
  "arrow_ltr.png": ["arrow-badge-up", "subtle"],
  "arrow_rtl.png": ["arrow-badge-up", "subtle"],
  "col_pointer.png": ["caret-down", "accent"],
  "col_pointer_ver.png": ["caret-right", "accent"],
  "east-mini.png": ["caret-right", "muted"],
  "west-mini.png": ["caret-left", "muted"],
  "north-mini.png": ["caret-up", "muted"],
  "south-mini.png": ["caret-down", "muted"],
  "zoom-plus-mini.png": ["zoom-in", "muted"],
  "zoom-minus-mini.png": ["zoom-out", "muted"],
  "zoom-world-mini.png": ["world", "muted"],
  "b_key.png": ["key", "warning"],
  "sort-asc.svg": ["caret-up", "muted"],
  "sort-desc.svg": ["caret-down", "muted"],
  "designer/2leftarrow.png": ["player-track-prev", "muted"],
  "designer/2leftarrow_m.png": ["player-track-prev", "muted"],
  "designer/2rightarrow.png": ["player-track-next", "muted"],
  "designer/2rightarrow_m.png": ["player-track-next", "muted"],
  "designer/anchor.png": ["pin", "muted"],
  "designer/and_icon.png": ["circle-plus", "muted"],
  "designer/or_icon.png": ["circle-dot", "muted"],
  "designer/ang_direct.png": ["direction-sign", "muted"],
  "designer/bottom.png": ["layout-bottombar", "muted"],
  "designer/def.png": ["star", "warning"],
  "designer/display_field.png": ["label", "muted"],
  "designer/downarrow1.png": ["caret-down", "muted"],
  "designer/downarrow2.png": ["caret-down", "accent"],
  "designer/downarrow2_m.png": ["caret-down", "muted"],
  "designer/uparrow2_m.png": ["caret-up", "muted"],
  "designer/rightarrow1.png": ["caret-right", "muted"],
  "designer/rightarrow2.png": ["caret-right", "accent"],
  "designer/exec.png": ["player-play", "success"],
  "designer/exec_small.png": ["player-play", "success"],
  "designer/exitFullscreen.png": ["zoom-out-area", "muted"],
  "designer/viewInFullscreen.png": ["zoom-in-area", "muted"],
  "designer/export.png": ["file-upload", "muted"],
  "designer/grid.png": ["grid-pattern", "muted"],
  "designer/help.png": ["help-circle", "muted"],
  "designer/minus.png": ["square-minus", "muted"],
  "designer/plus.png": ["square-plus", "muted"],
  "designer/other_table.png": ["table", "muted"],
  "designer/table.png": ["table", "accent"],
  "designer/page_add.png": ["file-plus", "success"],
  "designer/page_delete.png": ["file-x", "danger"],
  "designer/page_edit.png": ["file-pencil", "muted"],
  "designer/pdf.png": ["file-description", "muted"],
  "designer/query_builder.png": ["filter", "muted"],
  "designer/relation.png": ["relation-one-to-many", "muted"],
  "designer/reload.png": ["exchange", "muted"],
  "designer/resize.png": ["arrow-autofit-content", "subtle"],
  "designer/resizeright.png": ["arrow-autofit-width", "subtle"],
  "designer/save.png": ["device-floppy", "muted"],
  "designer/save_as.png": ["file-pencil", "muted"],
  "designer/toggle_lines.png": ["layout-rows", "muted"],
  "designer/FieldKey_small.png": ["key", "warning"],
  "designer/Field_small.png": ["point", "subtle"],
  "designer/Field_small_char.png": ["square-letter-a", "subtle"],
  "designer/Field_small_date.png": ["calendar", "subtle"],
  "designer/Field_small_int.png": ["square-number-1", "subtle"],
};

const tabler = (name) => {
  const file = tablerPath(name);
  if (!fs.existsSync(file)) throw new Error(`Tabler icon not found: ${name}`);
  return fs.readFileSync(file, "utf8").replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none" \/>\s*/, "");
};
const paths = (name) => [...tabler(name).matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);

// The files the original icon classes pointed at keep their names, redrawn
// with their class's glyph, so direct references to them match too.
const classFiles = {
  "asc_order.png": "asc_order",
  "bookmark-plus.svg": "b_bookmark",
  "table-browse.svg": "b_browse",
  "b_calendar.png": "b_calendar",
  "chart.svg": "b_chart",
  "close.svg": "b_close",
  "col-plus.svg": "b_column_add",
  "comment.svg": "b_comment",
  "b_dbstatistics.png": "b_dbstatistics",
  "table-minus.svg": "b_deltbl",
  "help.svg": "b_docs",
  "b_docsql.png": "b_docsql",
  "minus.svg": "b_drop",
  "edit.svg": "b_edit",
  "shredder.svg": "b_empty",
  "database-engine.svg": "b_engine",
  "event-plus.svg": "b_event_add",
  "event.svg": "b_events",
  "export.svg": "b_export",
  "favorite.svg": "b_favorite",
  "search-replace.svg": "b_find_replace",
  "b_firstpage.png": "b_firstpage",
  "field-index-text.svg": "b_ftext",
  "globe-alt.svg": "b_globe",
  "databases.svg": "b_group",
  "help-alt.svg": "b_help",
  "home.svg": "b_home",
  "import.svg": "b_import",
  "field-index.svg": "b_index",
  "index-plus.svg": "b_index_add",
  "b_inline_edit.png": "b_inline_edit",
  "row-plus.svg": "b_insrow",
  "b_lastpage.png": "b_lastpage",
  "tree-collapse.svg": "b_minus",
  "triangle-down-1.svg": "b_more",
  "col-move.svg": "b_move",
  "database-plus.svg": "b_newdb",
  "database-minus.svg": "db_drop",
  "b_newtbl.png": "b_newtbl",
  "b_nextpage.png": "b_nextpage",
  "favorite-alt.svg": "b_no_favorite",
  "b_pdfdoc.png": "b_pdfdoc",
  "plugin.svg": "b_plugin",
  "tree-expand.svg": "b_plus",
  "b_prevpage.png": "b_prevpage",
  "key-primary.svg": "b_primary",
  "print.svg": "b_print",
  "table-engine.svg": "b_props",
  "designer.svg": "b_relations",
  "report.svg": "b_report",
  "b_rename.svg": "b_rename",
  "routine-plus.svg": "b_routine_add",
  "routine.svg": "b_routines",
  "save.svg": "b_save",
  "b_sdb.png": "b_sdb",
  "search.svg": "b_search",
  "search-across.svg": "b_select",
  "b_snewtbl.png": "b_snewtbl",
  "field-spatial.svg": "b_spatial",
  "sql.svg": "b_sql",
  "b_sqldoc.png": "b_sqldoc",
  "manual.svg": "b_sqlhelp",
  "table-plus.svg": "b_table_add",
  "table-analyse.svg": "b_tblanalyse",
  "preferences.svg": "b_tblops",
  "optimize.svg": "b_tbloptimize",
  "b_tipp.png": "b_tipp",
  "flag-plus.svg": "b_trigger_add",
  "flag.svg": "b_triggers",
  "b_undo.png": "b_undo",
  "field-index-uinique.svg": "b_unique",
  "user-plus.svg": "b_usradd",
  "user-minus.svg": "b_usrdrop",
  "user.svg": "b_usredit",
  "users.svg": "b_usrlist",
  "version.svg": "b_versions",
  "b_view.png": "b_view",
  "table-view-plus.svg": "b_view_add",
  "table-view.svg": "b_views",
  "b_left.png": "b_left",
  "b_right.png": "b_right",
  "bd_browse.png": "bd_browse",
  "bd_deltbl.png": "bd_deltbl",
  "bd_drop.png": "bd_drop",
  "bd_edit.png": "bd_edit",
  "bd_empty.png": "bd_empty",
  "bd_export.png": "bd_export",
  "bd_firstpage.png": "bd_firstpage",
  "bd_ftext.png": "bd_ftext",
  "bd_index.png": "bd_index",
  "bd_insrow.png": "bd_insrow",
  "bd_lastpage.png": "bd_lastpage",
  "bd_nextpage.png": "bd_nextpage",
  "bd_prevpage.png": "bd_prevpage",
  "key.svg": "bd_primary",
  "bd_routine_add.png": "bd_routine_add",
  "bd_sbrowse.png": "bd_sbrowse",
  "bd_select.png": "bd_select",
  "bd_spatial.png": "bd_spatial",
  "bd_unique.png": "bd_unique",
  "col.svg": "centralColumns",
  "col-minus.svg": "centralColumns_delete",
  "col_drop.png": "col_drop",
  "console.svg": "console",
  "database.svg": "database",
  "glasses.svg": "eye",
  "eye_grey.png": "eye_grey",
  "visibility-hidden.svg": "hide",
  "item.png": "item",
  "lightbulb.png": "lightbulb",
  "lightbulb_off.png": "lightbulb_off",
  "more.png": "more",
  "new_data.png": "new_data",
  "new_data_hovered.png": "new_data_hovered",
  "new_data_selected.png": "new_data_selected",
  "new_data_selected_hovered.png": "new_data_selected_hovered",
  "new_struct.png": "new_struct",
  "new_struct_hovered.png": "new_struct_hovered",
  "new_struct_selected.png": "new_struct_selected",
  "new_struct_selected_hovered.png": "new_struct_selected_hovered",
  "wizard.svg": "normalize",
  "pause.svg": "pause",
  "php_sym.png": "php_sym",
  "triangle-right-1.svg": "play",
  "charset.svg": "s_asci",
  "s_attention.png": "s_attention",
  "s_cancel.png": "s_cancel",
  "s_cancel2.png": "s_cancel2",
  "gear.svg": "s_cog",
  "s_collapseall.png": "s_collapseall",
  "error.svg": "s_error",
  "host.svg": "s_host",
  "s_info.png": "s_info",
  "language.svg": "s_lang",
  "link.svg": "s_link",
  "lock.svg": "s_lock",
  "lock-open.svg": "s_unlock",
  "sign-out.svg": "s_loggoff",
  "notice.svg": "s_notice",
  "check.svg": "s_okay",
  "password.svg": "s_passwd",
  "s_process.png": "s_process",
  "s_really.png": "s_really",
  "reload.svg": "s_reload",
  "replication.svg": "s_replication",
  "user-props.svg": "s_rights",
  "s_sortable.png": "s_sortable",
  "server.svg": "s_status",
  "success.svg": "s_success",
  "s_sync.png": "s_sync",
  "table.svg": "s_tbl",
  "theme.svg": "s_theme",
  "caret-up-stop.svg": "s_top",
  "link-broken.svg": "s_unlink",
  "database-vars.svg": "s_vars",
  "s_views.png": "s_views",
  "visibility.svg": "show",
  "windows.svg": "window-new",
  "s_partialtext.png": "s_partialtext",
  "s_fulltext.png": "s_fulltext",
};
for (const [file, cls] of Object.entries(classFiles)) files[file] = classes[cls].slice(0, 2);

function svgFile(name, tone) {
  if (outlineIcons.has(name)) return tabler(name).replace('stroke="currentColor"', `stroke="${tones[tone][1]}"`);

  const d = paths(name).map((p) => `<path d="${p}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">`
    + `<g fill="${tones[tone][1]}">${d}</g></svg>\n`;
}

function pngFile(name, tone, width, height) {
  const colour = tones[tone][1];
  const size = Math.min(width, height, 16);
  const scale = size / 24;
  const d = paths(name).map((p) => `<path d="${p}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`
    + `<g fill="${colour}" transform="translate(${(width - size) / 2} ${(height - size) / 2}) scale(${scale})">${d}</g></svg>`;
  return new Resvg(svg, { fitTo: { mode: "original" }, font: { loadSystemFonts: false } }).render().asPng();
}

function pngSize(file) {
  const buf = fs.readFileSync(file);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

// 1. Image files referenced by path. The designer's <img> PNGs are swapped
// for their SVG twins at the glyph size the PNG drew.
let designerCss = "";
for (const [file, [name, tone]] of Object.entries(files)) {
  const target = path.join(imgDir, file);
  if (file.endsWith(".svg")) {
    fs.writeFileSync(target, svgFile(name, tone));
    continue;
  }
  const [w, h] = pngSize(target);
  fs.writeFileSync(target, pngFile(name, tone, w, h));
  if (file.startsWith("designer/")) {
    const twin = file.replace(/\.png$/, ".svg");
    const size = Math.min(w, h, 16);
    fs.writeFileSync(path.join(imgDir, twin), svgFile(name, tone));
    designerCss += `\nimg[src$="/${file}"] {\n  content: url("../img/${twin}");\n  width: ${size}px;\n  height: ${size}px;\n}\n`;
  }
}

// 2. Mask sources.
// jQuery UI (arrow-autofit-content is its resize grip), the designer's card
// toggle, the sidebar toggle, Copy to clipboard, Binary log and the colour mode
// toggle (sun, moon) also use masks.
const used = new Set([...Object.values(classes).map(([name]) => name), "x", "check", "arrow-autofit-content", "chevron-down", "layout-sidebar", "copy", "align-box-left-top", "sun", "moon"]);
const maskDir = path.join(imgDir, "tabler");
fs.rmSync(maskDir, { recursive: true, force: true });
fs.mkdirSync(maskDir);
for (const name of [...used].sort()) fs.writeFileSync(path.join(maskDir, `${name}.svg`), tabler(name));

// 3. Icon classes.
const byTone = {};
let css = `/* Generated by tools/icons.mjs from Tabler icons: do not edit. */

.icon {
  display: inline-block;
  margin: 0;
  margin-left: 0.3em;
  padding: 0 !important;
  width: 16px;
  height: 16px;
  vertical-align: -0.2em;
  background-color: ${tones.muted[0]};
  mask-position: center;
  mask-repeat: no-repeat;
  mask-size: 16px 16px;
}

a:hover > .icon,
button:hover > .icon,
.nav-link:hover > .icon,
.nav-item.active .icon {
  background-color: var(--color-fg);
}

.icon_fulltext {
  width: 50px;
  height: 19px;
}
`;
for (const [cls, [name, tone, state]] of Object.entries(classes)) {
  const size = sizes[cls];
  css += `\n.ic_${cls} {\n  mask-image: url("../img/tabler/${name}.svg");\n`;
  if (size) css += `  width: ${size[0]}px;\n  height: ${size[1]}px;\n  mask-size: contain;\n`;
  if (state === "disabled") css += "  opacity: 0.35;\n";
  css += "}\n";
  if (tone !== "muted") (byTone[tone] ??= []).push(cls);
}
// Tinted icons keep their meaning on hover: the doubled class outranks the
// hover rule above.
for (const [tone, list] of Object.entries(byTone)) {
  css += `\n${list.map((cls) => `.icon.ic_${cls}.ic_${cls}`).join(",\n")} {\n  background-color: ${tones[tone][0]};\n}\n`;
}
css += `\n/* Designer images: SVG twins of the PNGs phpMyAdmin references. */\n${designerCss}`;
fs.writeFileSync(path.join(root, "tailwind/base/icons.css"), css);

console.log(`${Object.keys(classes).length} classes, ${used.size} masks, ${Object.keys(files).length} files`);
