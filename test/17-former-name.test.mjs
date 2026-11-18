// The name and wordmark of ergonoi Map; a map kept under the former storage name moves to
// the current one once, and the former keys are gone after that.
import puppeteer from "puppeteer-core";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const check = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
await p.setViewport({ width: 1400, height: 850 });
await p.goto(process.env.MAP_URL); await sleep(800);
await p.evaluate(() => localStorage.clear()); await p.reload(); await sleep(800);
const s = await p.evaluate(() => { const b = document.querySelector(".brand"), w = b.querySelector(".bw"); return { title: document.title, text: b.textContent, wfont: w && getComputedStyle(w).fontFamily, header: getComputedStyle(document.querySelector("header")).backgroundColor }; });
check(s.title === "ergonoi Map" && s.text === "ergonoi Map", "name: " + s.text);
check(/Mona Sans Mono/.test(s.wfont || ""), "the word ergonoi in Mona Sans Mono");
check(s.header === "rgb(226, 200, 232)", "light Wisteria header");
await p.evaluate(() => document.getElementById("setDemo").click()); await sleep(600); await p.keyboard.press("Escape"); await sleep(300);
const n0 = await p.evaluate(() => window.__map.state().nodes.length);
await p.evaluate(() => { const m = localStorage.getItem("ergonoi-map"); localStorage.clear(); localStorage.setItem("outheis-map", m); localStorage.setItem("outheis-map.hidden", "[]"); localStorage.setItem("outheis-map.theme", "ergonoi"); });
await p.reload(); await sleep(900);
const k = await p.evaluate(() => Object.keys(localStorage).sort());
check(!k.some(x => x.startsWith("outheis-map")), "former keys gone: " + k.join(", "));
check(k.includes("ergonoi-map") && k.includes("ergonoi-map.hidden") && !k.includes("ergonoi-map.theme"), "moved to the current name");
check(n0 > 0 && await p.evaluate(() => window.__map.state().nodes.length) === n0, "the map is shown (" + n0 + " nodes)");
check(!errs.length, "no page errors " + errs.join(" | "));
await b.close();
