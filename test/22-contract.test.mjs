// Design contract (ergonoi-agenda design/index.html, section 13), the checks of the Agenda's
// contract test applied to the map: buttons of one block share one size, control heights 44 or
// 32, corners 0, 6, 8 or a circle, type sizes from the scale, contrast 4.5 : 1, the header's
// symbols on one centre line. Prints every deviation; fails if there is any.
import puppeteer from "puppeteer-core";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const check = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const SCALE = [12, 14, 15, 17, 22];

function audit(screen) {
  const RADII = ["0px", "6px", "8px", "50%"], HEIGHTS = [44, 32], SCALE_LIST = window.SCALE_LIST;
  const out = new Set();
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const c = getComputedStyle(e); return c.visibility !== "hidden" && c.display !== "none" && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const opaque = e => { for (let x = e; x; x = x.parentElement) if (parseFloat(getComputedStyle(x).opacity) < 1) return false; return true; };
  const where = e => { const p = []; for (let x = e, n = 0; x && x !== document.body && n < 3; x = x.parentElement, n++) p.unshift(x.tagName.toLowerCase() + (x.id ? "#" + x.id : "") + (typeof x.className === "string" && x.className.trim() ? "." + x.className.trim().split(/\s+/).slice(0, 2).join(".") : "")); return p.join(">"); };
  const label = e => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\d/g, "#").slice(0, 24);
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(",").map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgOf = e => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
  const controls = [...document.querySelectorAll("button, label.sec, input[type=text], input[type=search], input:not([type]), select")].filter(vis);
  const surfaced = e => { const c = getComputedStyle(e), bg = rgb(c.backgroundColor); return (bg && bg.a > 0) || parseFloat(c.borderTopWidth) > 0 && parseFloat(c.borderLeftWidth) > 0; };
  // 1. Buttons of one block share one size: siblings under one parent with a surface or frame.
  const byParent = new Map();
  for (const e of controls) if (e.tagName !== "INPUT" && e.tagName !== "SELECT" && surfaced(e) && e.textContent.trim()) {
    // The block: the panel, a section of the settings, a dialog, a sheet, the detail column.
    const p = e.closest("dialog, section, aside, #detail, #det, .panel, header, #tools, #bar, #side, #pop") || e.parentElement;
    if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(e);
  }
  // Neighbours: buttons of the same block whose rows are next to each other (centres less than
  // 70 px apart); rows that span the block (list rows, full-width actions) do not count.
  for (const [p, es] of byParent) {
    const pw = p.getBoundingClientRect().width;
    const bs = es.filter(e => e.getBoundingClientRect().width < pw * 0.6).map(e => { const r = e.getBoundingClientRect(); return { e, y: r.top + r.height / 2, h: Math.round(r.height), f: getComputedStyle(e).fontSize }; });
    for (let a = 0; a < bs.length; a++) for (let b2 = a + 1; b2 < bs.length; b2++) {
      const x = bs[a], y = bs[b2];
      if (Math.abs(x.y - y.y) < 70 && (Math.abs(x.h - y.h) > 1 || x.f !== y.f)) out.add(`block|${where(p)}|${label(x.e)}:${x.h}/${x.f} next to ${label(y.e)}:${y.h}/${y.f}`);
    }
  }
  // 2. Control heights 44 or 32.
  for (const e of controls) if (surfaced(e) || e.tagName === "INPUT") {
    const h = Math.round(e.getBoundingClientRect().height);
    if (!HEIGHTS.some(x => Math.abs(x - h) <= 1)) out.add(`height|${where(e)}|${label(e)}:${h}`);
  }
  for (const e of document.querySelectorAll("body *")) {
    if (!vis(e)) continue;
    const c = getComputedStyle(e);
    // 3. Corners: 0, 6, 8 or a circle.
    const r = c.borderTopLeftRadius;
    if (!RADII.includes(r) && !(parseFloat(r) >= Math.min(e.offsetWidth, e.offsetHeight) / 2)) out.add(`radius|${where(e)}|${r}`);
    if (!ownText(e)) continue;
    // 4. Type sizes from the scale.
    const fs = parseFloat(c.fontSize);
    if (!SCALE_LIST.includes(fs)) out.add(`type|${where(e)}|${fs}px`);
    // 5. Contrast of text against its ground.
    if (opaque(e) && !e.closest("svg")) {
      const fg = rgb(c.color), bg = bgOf(e);
      if (fg && fg.a > 0.5) { const a = lum(fg), b2 = lum(bg), cr = (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05); if (cr < 4.5) out.add(`contrast|${where(e)}|${c.color} on rgb(${bg.r}, ${bg.g}, ${bg.b})`); }
    }
  }
  // 6. Symbols of the header on one centre line.
  const hd = document.querySelector("header");
  if (hd && vis(hd)) {
    // The sync dot stands in the first line of the status text and follows that line; the caret
    // after the title follows the name of the view.
    const mids = [...hd.querySelectorAll("button:not(#titleBtn) svg")].filter(vis).map(e => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; });
    if (mids.length > 1 && Math.max(...mids) - Math.min(...mids) > 1.5) out.add(`centre|header|${(Math.max(...mids) - Math.min(...mids)).toFixed(1)}px`);
  }
  return [...out].map(x => screen + "|" + x);
}

const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const found = new Set();
for (const [kind, vp] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const p = await b.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.setViewport(vp);
  await p.goto(process.env.MAP_URL); await sleep(700);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await sleep(700);
  await p.evaluate(s => { window.SCALE_LIST = s; }, SCALE);
  const run = async name => { await sleep(300); for (const v of await p.evaluate(`(${audit})(${JSON.stringify(kind + ":" + name)})`)) found.add(v); };
  const reset = async () => { await p.keyboard.press("Escape"); await p.evaluate(() => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); }); await sleep(200); };
  await run("empty");
  await p.evaluate(() => document.getElementById("setDemo").click()); await sleep(600); await reset();
  await run("map");
  { const r = await p.evaluate(() => { const b = document.querySelector(".node").getBoundingClientRect(); return { x: b.left + 4, y: b.top + b.height / 2 }; }); await p.mouse.click(r.x, r.y); } await run("selected"); await reset();
  await p.evaluate(() => document.getElementById("tabList").click()); await run("list");
  await p.evaluate(() => document.getElementById("tabText").click()); await run("text");
  await p.evaluate(() => document.getElementById("tabMap").click()); await sleep(200);
  await p.evaluate(() => document.getElementById("btnMenu").click()); await run("side"); await reset();
  await p.evaluate(() => document.getElementById("titleBtn").click()); await run("title-menu"); await reset();
  await p.evaluate(() => document.getElementById("btnSettings").click()); await run("settings"); await reset();
  for (const id of ["dlgNewMap", "dlgVersions", "dlgPrint"]) { await p.evaluate(id => { try { document.getElementById(id).showModal(); } catch (e) {} }, id); await run(id); await reset(); }
  check(!errs.length, kind + ": no page errors " + errs.join(" | "));
  await p.close();
}
await b.close();
const all = [...found].sort();
for (const x of all) console.log("  DEV  " + x);
check(!all.length, "no deviations from the design contract (" + all.length + ")");
