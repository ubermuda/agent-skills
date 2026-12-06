#!/usr/bin/env node
// Checks a WoW Forever addon folder before it is installed or committed.
//
//   node check-addon.mjs <AddonFolder> [--interface 16001]
//
// Errors (exit 1): no .toc, a file the .toc lists is missing or empty,
// a Lua file doesn't parse as Lua 5.1.
// Warnings: unexpected Interface number, file name case differs from the .toc
// (works on Windows, breaks elsewhere), global variables written outside the
// expected ones (SavedVariables, SLASH_*, BINDING_*, the addon's own name).
//
// Needs luaparse: run `npm install` once in this folder.

import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
let luaparse;
try {
  luaparse = require("luaparse");
} catch {
  console.error("luaparse not found. Run `npm install` in " + path.dirname(new URL(import.meta.url).pathname));
  process.exit(2);
}

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith("--"));
const ifaceIdx = args.indexOf("--interface");
const expectedInterface = ifaceIdx >= 0 ? args[ifaceIdx + 1] : "16001";
if (!dir) {
  console.error("usage: node check-addon.mjs <AddonFolder> [--interface 16001]");
  process.exit(2);
}

const errors = [];
const warnings = [];
const addonName = path.basename(path.resolve(dir));

// --- .toc ------------------------------------------------------------------
const tocs = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".toc"));
if (tocs.length === 0) {
  console.error(`ERROR no .toc file in ${dir}`);
  process.exit(1);
}
const toc = tocs.find((t) => t.toLowerCase() === `${addonName.toLowerCase()}.toc`) || tocs[0];
if (!toc.toLowerCase().startsWith(addonName.toLowerCase())) {
  warnings.push(`${toc}: .toc name doesn't match the folder name "${addonName}"; WoW won't load it`);
}
const tocText = fs.readFileSync(path.join(dir, toc), "utf8").replace(/^﻿/, "");
const meta = {};
const files = [];
for (const raw of tocText.split(/\r?\n/)) {
  const line = raw.trim();
  if (!line) continue;
  const m = line.match(/^##\s*([^:]+):\s*(.*)$/);
  if (m) { meta[m[1].trim().toLowerCase()] = m[2].trim(); continue; }
  if (line.startsWith("#")) continue;
  files.push(line.replace(/\\/g, "/"));
}

if (!meta.interface) warnings.push(`${toc}: no ## Interface line`);
else if (!meta.interface.split(/\s*,\s*/).includes(expectedInterface)) {
  warnings.push(`${toc}: ## Interface is ${meta.interface}, expected ${expectedInterface} for WoW Forever`);
}

const allowedGlobals = new Set([addonName]);
for (const key of ["savedvariables", "savedvariablespercharacter"]) {
  for (const v of (meta[key] || "").split(/\s*,\s*/)) if (v) allowedGlobals.add(v);
}
const isAllowedGlobal = (n) =>
  allowedGlobals.has(n) || /^SLASH_/.test(n) || /^BINDING_/.test(n) || n.startsWith(addonName);

// --- files -----------------------------------------------------------------
function exactCaseExists(rel) {
  let cur = dir;
  for (const part of rel.split("/")) {
    let entries;
    try { entries = fs.readdirSync(cur); } catch { return { exists: false }; }
    if (entries.includes(part)) { cur = path.join(cur, part); continue; }
    const ci = entries.find((e) => e.toLowerCase() === part.toLowerCase());
    if (!ci) return { exists: false };
    return { exists: true, caseMismatch: true, actual: path.join(cur, ci) };
  }
  return { exists: true, actual: cur };
}

function globalWrites(ast) {
  const found = [];
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(visit); return; }
    if (node.type === "AssignmentStatement") {
      for (const v of node.variables) {
        if (v.type === "Identifier" && !v.isLocal) found.push({ name: v.name, line: v.loc.start.line });
      }
    }
    if (node.type === "FunctionDeclaration" && node.identifier &&
        node.identifier.type === "Identifier" && !node.isLocal && !node.identifier.isLocal) {
      found.push({ name: node.identifier.name, line: node.identifier.loc.start.line });
    }
    for (const k of Object.keys(node)) if (k !== "loc" && k !== "range") visit(node[k]);
  };
  visit(ast);
  return found;
}

let luaCount = 0;
for (const rel of files) {
  const res = exactCaseExists(rel);
  if (!res.exists) { errors.push(`${rel}: listed in ${toc} but missing`); continue; }
  if (res.caseMismatch) warnings.push(`${rel}: case differs on disk (${path.relative(dir, res.actual)})`);
  const text = fs.readFileSync(res.actual, "utf8").replace(/^﻿/, "");
  if (text.trim().length === 0) { errors.push(`${rel}: file is empty`); continue; }
  if (!rel.toLowerCase().endsWith(".lua")) continue;
  luaCount++;
  let ast;
  try {
    ast = luaparse.parse(text, { luaVersion: "5.1", scope: true, locations: true, comments: false });
  } catch (e) {
    errors.push(`${rel}:${e.line ?? "?"}: syntax error: ${e.message}`);
    continue;
  }
  if (/^libs?\//i.test(rel)) continue; // embedded libraries manage their own globals
  const seen = new Set();
  for (const g of globalWrites(ast)) {
    if (isAllowedGlobal(g.name) || seen.has(g.name)) continue;
    seen.add(g.name);
    warnings.push(`${rel}:${g.line}: writes global "${g.name}" (make it local or put it on ns)`);
  }
}

// --- report ----------------------------------------------------------------
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${addonName}: ${files.length} files in ${toc}, ${luaCount} Lua parsed, ` +
  `${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
