// The map in the vocabulary of ergonoi Agenda (docs/format.md): former forms are read and
// written in the present one; ids and revisions stay; a changed node gets a new revision;
// several sets, facets and tags of ergonoi Agenda the map does not use are kept.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const check = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
await p.setViewport({ width: 1280, height: 800 });
await p.goto(process.env.MAP_URL); await sleep(800);

const V13 = `Map: Summer trip
Group: Places #group-places #color-218380
Group: Status #group-status #color-2B3BD6 #stickers
Summer trip #node-1 #with-2 #to-4 #dashed #label-"before July" #at-5222,4092
Places #node-2 #group-places #with-1 #at-5100,4200
Pack the tent #node-4 #from-1 #label-"before July" #dashed #at-5300,4300 #pinned
booked #node-12 #group-status #at-5000,4000
`;
const V12 = `Root #id-1 #id-2 #link-plain #at-0,0
Child #id-2 #id-1 #link-plain #at-100,0
`;
const load = t => p.evaluate(t => { const s = window.__map.fromText(t, { nodes: [], edges: [], counter: 1, legend: {} }); window.__map.state().nodes = s.nodes; Object.assign(window.__map.state(), s); return window.__map.toText(); }, t);

const t13 = await load(V13);
check(/^Journal id: [0-9a-f-]{36} #journal-map #type-meta$/m.test(t13) && /^Journal name: Summer trip #type-meta #id-\d{19} #rev-\d{19}$/m.test(t13), "0.9.13: the name becomes the journal name, the journal gets its id and kind");
check(/^Set: Places #set-(\d{19}) #color-218380 #type-meta #id-\1 #rev-\d{19}$/m.test(t13) && /^Set: Status #set-\d{19} #color-2B3BD6 #stickers #type-meta/m.test(t13), "groups become sets with colour and #stickers");
const sid = t => (new RegExp("^" + t + " .*#id-(\\d{19})", "m").exec(t13) || [])[1];
check(new RegExp("^Summer trip #facet-none #link-with-" + sid("Places") + " #link-to-" + sid("Pack the tent") + " #edge-dashed-" + sid("Pack the tent") + " #edge-label-" + sid("Pack the tent") + '-"before July"', "m").test(t13), "links name the other node by its id, edge attributes too, on both nodes");
check(new RegExp("^Pack the tent #facet-none #link-from-" + sid("Summer trip") + " #edge-dashed-" + sid("Summer trip"), "m").test(t13), "the other side carries the link and its attributes");
check(!/#node-|#group-| #with-| #to-|#dashed |#label-"|^Map:|^Group:/m.test(t13), "nothing of the former form is left");

const t12 = await load(V12);
check(/^Root #facet-none #link-with-\d{19} #at-0,0 #id-\d{19} #rev-\d{19}$/m.test(t12), "0.9.12 (#id-<n> #link-<kind>) is read too");

// Reading the present form again changes nothing; revisions stay.
await load(t13);
const again = await p.evaluate(() => window.__map.toText());
check(again === t13, "the present form comes back unchanged");

// A changed node gets a new revision; the others keep theirs.
const before = await p.evaluate(() => Object.fromEntries(window.__map.state().nodes.map(n => [n.title, n.rev])));
await p.evaluate(() => { const n = window.__map.state().nodes.find(n => n.title === "Places"); n.title = "Places to go"; });
const t2 = await p.evaluate(() => window.__map.toText());
const after = await p.evaluate(() => Object.fromEntries(window.__map.state().nodes.map(n => [n.title, n.rev])));
check(after["Places to go"] && after["Places to go"] !== before["Places"] && after["Summer trip"] === before["Summer trip"], "a changed node gets a new revision, the others keep theirs");
check(new RegExp("#id-" + sid("Places") + " #rev-" + after["Places to go"] + "$", "m").test(t2), "the id stays");

// Several sets, facets and other tags of ergonoi Agenda are kept.
const extra = t13.replace(/^(booked #facet-none) (#set-\d{19})/m, `$1 #facet-family $2 #set-${sid("Places") ? (/^Set: Places #set-(\d{19})/m.exec(t13) || [])[1] : ""} #topic-holidays`);
const back = await load(extra);
check(/^booked #facet-none #facet-family #set-\d{19} #set-\d{19} #topic-holidays/m.test(back), "two facets, two sets and #topic are kept: " + (/^booked .*$/m.exec(back) || [""])[0].slice(0, 120));

// New nodes get the facet most nodes carry.
await load(t13.replace(/#facet-none/g, "#facet-travel"));
await p.evaluate(() => { const st = window.__map.state(); st.nodes.push({ id: "n99", title: "New one", color: "#B8B4B4", x: 0, y: 0, pinned: false }); });
check(/^New one #facet-none /m.test(await p.evaluate(() => window.__map.toText())), "a new node gets #facet-none, whatever the others carry");
await load(t13.replace("Journal facet: none", "Journal facet: family"));
await p.evaluate(() => { const st = window.__map.state(); st.nodes.push({ id: "n98", title: "Another", color: "#B8B4B4", x: 0, y: 0, pinned: false }); });
const tf = await p.evaluate(() => window.__map.toText());
check(/^Journal facet: family #type-meta$/m.test(tf) && /^Another #facet-family /m.test(tf) && /^Places #facet-none /m.test(tf), "a map with a facet: new nodes inherit it, nodes keep their own");
check(/^Journal facet: none #type-meta$/m.test(t13), "every map has a facet, none until one is chosen");
const convF = await load("Journal facet: family #type-meta\n" + V13);
check(/^Places #facet-family /m.test(convF), "converting a map with a facet gives its nodes that facet");

// The converter does the same for files.
const here = dirname(fileURLToPath(import.meta.url)), dir = mkdtempSync(join(tmpdir(), "convert-"));
writeFileSync(join(dir, "a.txt"), V13);
execFileSync("node", [join(here, "..", "tools", "convert.mjs"), join(dir, "a.txt")]);
const conv = readFileSync(join(dir, "a.txt"), "utf8");
check(readFileSync(join(dir, "a.txt.bak"), "utf8") === V13 && /^Set: Places #set-\d{19}/m.test(conv) && !/#node-/.test(conv), "the converter writes the present form and keeps the original as .bak");
const conv2 = execFileSync("node", [join(here, "..", "tools", "convert.mjs"), join(dir, "a.txt")]).toString();
check(/already in the present form/.test(conv2) && readFileSync(join(dir, "a.txt"), "utf8") === conv, "a converted file stays as it is");
const viaMap = await load(conv);
if (viaMap !== conv) { const a = viaMap.split("\n"), c = conv.split("\n"); a.forEach((l, i) => { if (l !== c[i]) console.log("map:  " + l + "\nconv: " + c[i]); }); }
check(viaMap === conv, "the map reads a converted file and writes it unchanged");

// Choosing the facet in the menu of the map name: nodes that carried only the former facet follow.
await load(t13);
await p.click("#titleBtn"); await sleep(300);
await p.evaluate(() => [...document.querySelectorAll("#pop .opt")].find(o => o.textContent === "Facet: none").click()); await sleep(200);
await p.evaluate(() => { const i = document.querySelector('#pop input[aria-label="Facet of the map"]'); i.value = "Travel"; i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })); }); await sleep(300);
const tm = await p.evaluate(() => window.__map.toText());
check(/^Journal facet: travel #type-meta$/m.test(tm) && /^Places #facet-travel /m.test(tm), "the facet chosen in the menu becomes the map's, and its nodes follow");
// The converter in the map: chosen files come back as downloads in the present form.
const got = await p.evaluate(async (v13, conv) => {
  const caught = [];
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) caught.push(fetch(this.href).then(r => r.text()).then(t => ({ name: this.download, t }))); else orig.call(this); };
  const dt = new DataTransfer();
  dt.items.add(new File([v13], "old.txt", { type: "text/plain" }));
  dt.items.add(new File([conv], "new.txt", { type: "text/plain" }));
  const inp = document.getElementById("convertPick"); inp.files = dt.files;
  inp.dispatchEvent(new Event("change"));
  await new Promise(r => setTimeout(r, 1500));
  HTMLAnchorElement.prototype.click = orig;
  return { files: await Promise.all(caught), notice: document.body.innerText };
}, V13, conv);
check(got.files.length === 1 && got.files[0].name === "old.txt" && /^Set: Places #set-\d{19}/m.test(got.files[0].t) && !/#node-/.test(got.files[0].t), "the map converts a chosen file and downloads it under its own name");
check(/1 converted and downloaded: old\.txt/.test(got.notice) && /1 already in the present form: new\.txt/.test(got.notice), "it says what it did");
check(!errs.length, "no page errors " + errs.join(" | "));
await b.close();
