#!/usr/bin/env node
// Converts map files of a former form (0.9.12: #id-<n> #link-<kind>; 0.9.13: #node-<n>,
// #with-/#to-/#from-/#both-<n>, #dashed, #label-"…", Group:, Map:) into the present form
// (docs/format.md), the vocabulary of ergonoi Agenda: #id, #rev, #facet, #set,
// #link-<kind>-<id>, #edge-<attribute>-<id>. A file already in the present form comes out
// unchanged.
//
// Usage:
//   node tools/convert.mjs map.txt [more.txt …]            writes map.txt, keeps map.txt.bak
//   node tools/convert.mjs --out <folder> map.txt [ …]     writes into <folder>, leaves the originals
//   node tools/convert.mjs --check map.txt [ …]            only reports what would change
//
// The map in the browser converts on its own: it reads every former form and writes the
// present one. This tool is for files that are not opened in the map.
import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
import { basename, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID, randomInt } from "node:crypto";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const ctx = { module: undefined };
vm.runInNewContext(readFileSync(join(here, "..", "src", "format.js"), "utf8") + "\nthis.MapFormat = MapFormat;", ctx);
const MapFormat = ctx.MapFormat;

const args = process.argv.slice(2);
let out = "", check = false;
const files = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") out = args[++i];
  else if (args[i] === "--check") check = true;
  else if (args[i] === "-h" || args[i] === "--help") { console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 15).map(l => l.replace(/^\/\/ ?/, "")).join("\n")); process.exit(0); }
  else files.push(args[i]);
}
if (!files.length) { console.error("usage: node tools/convert.mjs [--out <folder>] [--check] <map file> …"); process.exit(2); }
if (out && !existsSync(out)) mkdirSync(out, { recursive: true });

const next = MapFormat.snowflakes(randomInt(1024));
let failed = 0;
for (const f of files) {
  let text;
  try { text = readFileSync(f, "utf8"); } catch (err) { console.error(f + ": " + err.message); failed++; continue; }
  const parsed = MapFormat.parse(text);
  if (parsed.errors.length) { console.error(f + ": not converted\n  " + parsed.errors.join("\n  ")); failed++; continue; }
  const model = MapFormat.toModel(parsed, next, randomUUID);
  const result = MapFormat.write(model);
  const former = parsed.nodes.filter(n => !n.sid).length, groups = parsed.sets.filter(s => !s.sid).length;
  const same = result === text || result === text + "\n";
  const what = same ? "already in the present form" : `${parsed.nodes.length} nodes (${former} from a former form), ${parsed.sets.length} sets (${groups} from groups), ${parsed.meta.length} other lines kept`;
  if (check || same) { console.log(f + ": " + what); continue; }
  const target = out ? join(out, basename(f)) : f;
  if (!out) copyFileSync(f, f + ".bak");
  writeFileSync(target, result);
  console.log(f + ": " + what + " -> " + target + (out ? "" : " (original in " + basename(f) + ".bak)"));
}
process.exit(failed ? 1 : 0);
