// BIRCO banner directive (Edgar 2026-12-12) for Cash Diamond. Fails (exit 1) if any rule breaks:
// - the banner shows ONLY on the title menu and the end-of-game results bar, in a fixed reserved slot
// - no ad call at all on any game, shop, Online Vs, Full Game / grown-up / payment or More from BIRCO screen
// - no video / interstitial / rewarded / app-open ads anywhere in the code; no AdMob ids in git; web has no ads
// - switch off (the default build) = AdMob is never called; past Full Game buyers stay ad-free, later buyers don't
// Run: python3 _src/build.py _src/v21.html vX && python3 _src/build.py _src/v21.html s --store && node _src/test-ads.mjs
import { createRequire } from 'module';
import { execSync } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';
import assert from 'assert/strict';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const ROOT = new URL('..', import.meta.url).pathname;
const serve = (dir, port) => http.createServer((q, r) => { const f = path.join(ROOT, dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d) }) }).listen(port);
const s1 = serve('dist-store', 8111), s2 = serve('dist', 8112);
let fails = 0; const ok = (cond, name) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) fails++ };

// ---- 1. code rules (static) ----
const native = fs.readFileSync(ROOT + 'app/src/native.js', 'utf8');
const mon = fs.readFileSync(ROOT + '_src/monetize.js', 'utf8');
ok(!/RewardVideo|Rewarded|Interstitial|AppOpen|RewardInterstitial/i.test(native.replace(/^\s*\/\/.*$/gm, '')), 'no video, interstitial, rewarded or app-open ad calls in the app');
ok(!/Watch a video/i.test(mon), 'no "watch a video" button');
ok(/tagForChildDirectedTreatment: KIDS/.test(native) && /npa: true/.test(native) && /maxAdContentRating: 'General'/.test(native) && /const KIDS = true/.test(native), 'kids settings: child-directed, under-age, G rating, non-personalized');
ok(!/requestTrackingAuthorization/.test(native), 'Apple tracking prompt never shown');
const tracked = execSync('git ls-files', { cwd: ROOT }).toString().split('\n').filter(f => f && !/\.(png|jpe?g|mp4|aab|apk|jar|jks)$/.test(f) && fs.existsSync(ROOT + f));
const leaks = tracked.filter(f => /ca-app-pub-(?!3940256099942544)\d{16}[~/]\d{10}/.test(fs.readFileSync(ROOT + f, 'utf8')));
ok(leaks.length === 0, 'no BIRCO AdMob ids in git' + (leaks.length ? ': ' + leaks.join(', ') : ''));
ok(!/adsbygoogle|pagead2\.googlesyndication/.test(fs.readFileSync(ROOT + 'dist/index.html', 'utf8')), 'web version has no ads (no AdSense)');
const apply = env => { try { execSync('node -e "import(\'./ads-apply.mjs\').then(m=>console.log(JSON.stringify(m.ADS_RUNTIME)))"', { cwd: ROOT + 'app', env: { ...process.env, ...env }, stdio: 'pipe' }).toString(); return 'ok' } catch (e) { return 'threw' } };
ok(apply({ CD_ADS: 'on', ADMOB_ANDROID_APP_ID: '', ADMOB_IOS_APP_ID: '' }) === 'threw', 'switch on without the AdMob secrets stops the build');
const offRt = JSON.parse(execSync('node -e "import(\'./ads-apply.mjs\').then(m=>console.log(JSON.stringify(m.ADS_RUNTIME)))"', { cwd: ROOT + 'app', env: { ...process.env, CD_ADS: '' } }).toString().trim().split('\n').pop());
ok(offRt.on === false && !offRt.androidBanner && !offRt.iosBanner, 'default build: switch off, no banner ids');

// ---- 2. screens (store build, AdMob mocked) ----
const mock = ({ available = true, pastBuyer = false } = {}) => `window.__calls=[];window.__on=false;window.CDN={native:true,platform:'android',store:'Google Play',
 price:async()=>'$3.99',buy:async()=>true,owned:async()=>false,restore:async()=>false,pastBuyer:async()=>${pastBuyer},
 ads:{available:${available},slot:50,pastBuyersBefore:'2026-12-12',privacyNeeded:async()=>false,privacy:async()=>false,
  banner:async on=>{window.__calls.push(on);window.__on=on;return on}}};`;
const b = await chromium.launch(); const errs = [];
async function page(port, nativeJs, full) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|raw\.githubusercontent\.com|railway\.app/, r => r.abort());
  if (full) await ctx.addInitScript(at => localStorage.setItem('cd_full', JSON.stringify({ code: 'store', at })), full);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  if (nativeJs) await p.route('**/native.js', r => r.fulfill({ contentType: 'text/javascript', body: nativeJs }));
  await p.goto(`http://localhost:${port}/`, { waitUntil: 'load' }); await p.waitForTimeout(700);
  return { ctx, p };
}
const on = p => p.evaluate(() => window.__on);
// watch a screen for a while: the banner must never be asked for
async function never(p, ms = 1500) { await p.evaluate(() => { window.__seen = window.__on; window.__w = setInterval(() => { if (window.__on) window.__seen = true }, 20) });
  await p.waitForTimeout(ms); return p.evaluate(() => { clearInterval(window.__w); return !window.__seen }) }

{ const { ctx, p } = await page(8111, mock());
  ok(await on(p), 'title menu: banner on');
  const pad = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById('title')).paddingBottom));
  ok(pad >= 58, `title menu: fixed slot kept free at the bottom (${pad}px)`);
  await p.evaluate(() => { const t = document.getElementById('title'); t.scrollTop = t.scrollHeight }); await p.waitForTimeout(100);
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/menu-bottom.png' });
  const lowest = await p.evaluate(() => Math.max(...[...document.querySelectorAll('#title button')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().bottom)));
  ok(lowest <= 780 - 50, `title menu scrolled to the end: no button under the banner slot (lowest button bottom ${Math.round(lowest)}px)`);
  await p.tap('#shopBtn'); await p.waitForTimeout(400); ok(await never(p, 800), 'shop: no banner');
  await p.tap('#closeShop'); await p.waitForTimeout(500); ok(await on(p), 'back on the title menu: banner on again');
  await p.tap('#fullBtn'); await p.waitForTimeout(400); ok(await never(p, 800), 'Full Game sheet: no banner');
  await p.tap('.cdcard [data-buy]'); await p.waitForTimeout(400); ok(await never(p, 800), 'grown-up check / payment: no banner');
  await p.evaluate(() => document.querySelector('.cdsheet').remove()); await p.waitForTimeout(500);
  await p.tap('#moreBtn'); await p.waitForTimeout(400); ok(await never(p, 800), 'More from BIRCO: no banner');
  await p.evaluate(() => document.querySelector('.bpSheet .bpX')?.click() || document.querySelector('.bpSheet')?.remove()); await p.waitForTimeout(500);
  await p.tap('#onlineBtn'); await p.waitForTimeout(400); ok(await never(p, 800), 'Online Vs lobby: no banner');
  await p.evaluate(() => toMenu()); await p.waitForTimeout(500);
  const pb = await p.evaluate(() => window.__calls.length);
  await p.tap('#playBtn'); await p.waitForTimeout(50); ok(await never(p, 2500), 'Play Ball game round: no banner');
  await p.evaluate(() => toMenu()); await p.waitForTimeout(500);
  await p.evaluate(() => { $('title').hidden = true; newDerby({ dlv: 0 }) }); ok(await never(p, 2000), 'HR Derby round: no banner');
  await p.evaluate(() => toMenu()); await p.waitForTimeout(500);
  await p.evaluate(() => { $('title').hidden = true; newPitchStage(0) }); ok(await never(p, 2000), 'Pitch Challenge round: no banner');
  await p.evaluate(() => { G.pcPts = G.pcStage.goal; S.money += 400; pcEnd() }); await p.waitForTimeout(500);
  ok(!!(await p.$('.cdmBar')) && await on(p), 'results bar after a stage: banner on');
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/results.png' });
  const barBottom = await p.evaluate(() => document.querySelector('.cdmBar').getBoundingClientRect().bottom);
  ok(barBottom <= 780 - 50, `results bar sits above the banner slot (${Math.round(barBottom)}px)`);
  await p.waitForTimeout(6000); ok(!(await on(p)) && await p.evaluate(() => G.pcSi === 1), 'next stage starts: banner off');
  ok(await never(p, 1000), 'next stage round: no banner');
  await p.evaluate(() => { CDM.start(); G.online = true; S.money += 500; CDM.end() }); ok(await never(p, 800), 'online game results: no banner');
  ok(pb >= 1, 'banner was asked for only on allowed screens (calls: ' + (await p.evaluate(() => window.__calls.join(','))) + ')');
  await ctx.close(); }

// switch off: AdMob is never called anywhere
{ const { ctx, p } = await page(8111, mock({ available: false }));
  await p.tap('#playBtn'); await p.waitForTimeout(800); await p.evaluate(() => toMenu()); await p.waitForTimeout(600);
  ok((await p.evaluate(() => window.__calls.length)) === 0, 'switch off: no ad call on any screen');
  await ctx.close(); }
// past buyer (Full Game before the banner release) stays ad-free; a new buyer keeps the banner
{ const { ctx, p } = await page(8111, mock(), Date.parse('2026-11-20'));
  ok((await p.evaluate(() => window.__calls.length)) === 0 && await p.evaluate(() => CDM.adFree()), 'past buyer: no banner');
  await ctx.close(); }
{ const { ctx, p } = await page(8111, mock(), Date.parse('2027-01-05'));
  ok(await on(p), 'new buyer after the banner release: banner on the menu');
  await ctx.close(); }
{ const { ctx, p } = await page(8111, mock({ pastBuyer: true }), Date.parse('2027-01-05'));
  await p.waitForTimeout(500); ok(!(await on(p)) && await p.evaluate(() => CDM.adFree()), 'reinstall: store shows an old purchase -> ad-free');
  await ctx.close(); }
// web version: no ads object, nothing to show
{ const { ctx, p } = await page(8112, null);
  ok(await p.evaluate(() => !window.CDN && !document.body.classList.contains('cdAd')), 'web version: no ads');
  await ctx.close(); }

ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await b.close(); s1.close(); s2.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
