// Protect with PIN: the map and its versions are kept encrypted in the browser, the start
// asks for the PIN, a wrong PIN opens nothing, removing the PIN keeps the map in the clear.
import puppeteer from "puppeteer-core";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const check = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
await p.setViewport({ width: 1400, height: 850 });
await p.goto(process.env.MAP_URL); await sleep(800);
await p.evaluate(async () => { localStorage.clear(); await new Promise(r => { const q = indexedDB.deleteDatabase("ergonoi-map"); q.onsuccess = q.onerror = q.onblocked = r; }); });
await p.reload(); await sleep(800);
await p.evaluate(() => document.getElementById("setDemo").click()); await sleep(600); await p.keyboard.press("Escape"); await sleep(300);
const titles = await p.evaluate(() => window.__map.state().nodes.map(n => n.title));
await p.evaluate(() => window.__map.takeVersion()); await sleep(300);
const visible = id => p.evaluate(id => { const e = document.getElementById(id); return !!e && e.open; }, id);
const stored = () => p.evaluate(async () => {
  const ls = Object.keys(localStorage).map(k => k + "=" + localStorage.getItem(k)).join("\n");
  const vs = await new Promise(r => { const q = indexedDB.open("ergonoi-map", 1); q.onsuccess = () => { const t = q.result.transaction("versions").objectStore("versions").getAll(); t.onsuccess = () => r(t.result); }; });
  return { ls, vs: JSON.stringify(vs), plain: localStorage.getItem("ergonoi-map"), locked: localStorage.getItem("ergonoi-map.locked") };
});
const hasTitle = t => titles.some(x => x.length > 3 && t.includes(x));

// protect
await p.click('#side [data-f="pin"]'); await sleep(200);
await p.screenshot({ path: process.env.OUT + "/m-pin-protect.png" });
check(await visible("dlgPin"), "the PIN dialog opens from File");
await p.type("#pinNew", "12"); await p.type("#pinRep", "12"); await p.click("#pinGo"); await sleep(200);
check(/at least/.test(await p.$eval("#pinMsg", e => e.textContent)), "a short PIN is refused");
await p.$eval("#pinNew", e => e.value = ""); await p.$eval("#pinRep", e => e.value = "");
await p.type("#pinNew", "4711"); await p.type("#pinRep", "4712"); await p.click("#pinGo"); await sleep(200);
check(/differ/.test(await p.$eval("#pinMsg", e => e.textContent)), "two different entries are refused");
await p.$eval("#pinRep", e => e.value = ""); await p.type("#pinRep", "4711"); await p.click("#pinGo"); await sleep(2500);
check(!(await visible("dlgPin")), "protected");
let s = await stored();
check(!s.plain && !!s.locked, "only the encrypted record in localStorage");
check(!hasTitle(s.ls) && !hasTitle(s.vs), "no node title in localStorage or in the versions");
await p.reload(); await sleep(800);
check(await visible("dlgUnlock"), "the start asks for the PIN");
check(await p.evaluate(() => window.__map.state().nodes.length) === 0, "nothing shown before the PIN");
check(await p.$eval("#mapName", e => e.textContent) === "", "no map name before the PIN");
await p.screenshot({ path: process.env.OUT + "/m-pin-unlock.png" });
await p.type("#unPin", "0000"); await p.click("#unGo"); await sleep(2000);
check(await visible("dlgUnlock") && /does not open/.test(await p.$eval("#unMsg", e => e.textContent)), "a wrong PIN opens nothing");
await p.$eval("#unPin", e => e.value = ""); await p.type("#unPin", "4711"); await p.keyboard.press("Enter"); await sleep(2500);
check(!(await visible("dlgUnlock")), "the right PIN opens the map");
check(await p.evaluate(() => window.__map.state().nodes.length) === titles.length, "all " + titles.length + " nodes back");
check(/on/.test(await p.$eval('#side [data-f="pin"] .r', e => e.textContent)), "File shows the PIN as on");
// an encrypted version restores
await p.click('#side [data-f="ver"]'); await sleep(300);
await p.click("#versions [data-ver]"); await sleep(500);
check(!(await visible("dlgVersions")), "an encrypted version restores");
// dialog for an existing PIN
await p.click('#side [data-f="pin"]'); await sleep(200);
await p.screenshot({ path: process.env.OUT + "/m-pin-change.png" });
await p.type("#pinCur", "9999"); await p.click("#pinOff"); await sleep(2000);
check(/not right/.test(await p.$eval("#pinMsg", e => e.textContent)), "removing needs the current PIN");
await p.$eval("#pinCur", e => e.value = ""); await p.type("#pinCur", "4711"); await p.click("#pinOff"); await sleep(2500);
s = await stored();
check(!!s.plain && !s.locked && hasTitle(s.plain) && hasTitle(s.vs), "without the PIN, map and versions in the clear again");
await p.reload(); await sleep(900);
check(!(await visible("dlgUnlock")) && await p.evaluate(() => window.__map.state().nodes.length) === titles.length, "opens without asking");
// forgot the PIN
await p.click('#side [data-f="pin"]'); await sleep(200);
await p.type("#pinNew", "abcd"); await p.type("#pinRep", "abcd"); await p.click("#pinGo"); await sleep(2500);
await p.reload(); await sleep(800);
await p.click("#unForgot"); await sleep(200);
await p.screenshot({ path: process.env.OUT + "/m-pin-forgot.png" });
await p.click("#unRemove"); await sleep(800);
s = await stored();
check(!(await visible("dlgUnlock")) && !s.locked && await p.evaluate(() => window.__map.state().nodes.length) === 0, "forgot: the map is gone from this browser, an empty map starts");
check(!errs.length, "no page errors " + errs.join(" | "));
await b.close();
