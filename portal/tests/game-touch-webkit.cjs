'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const origin = 'https://touch.invalid';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const targets = {
  'bilgi-yarismasi/yayin.html': ['button#start', 'button#fullscreen'],
  'kutu-yarismasi/yayin.html': ['button#start', 'button#fullscreen'],
  'plaka-oyunu/yayin.html': ['button#start', 'select#duration', 'select#deck'],
  'kelime-bulmaca/ranked.html': ['button#back', 'canvas#tuval', 'button#normal', 'button#hard'],
  'mangala-oyna/online.html': ['button#create', 'canvas#scene', 'button#join', 'input#inviteValue', 'input#joinCode'],
  'fener-ve-poyraz/eski.html': ['button#solo', 'textarea#shareText'],
  'iki-kisilik-futbol/eski.html': ['button#solo', 'select#difficulty', 'textarea#shareText'],
  'mangala-oyna/eski.html': ['button#solo', 'select#level', 'select#length'],
  'okey-oyna/eski.html': ['button#launch', 'textarea#puzzleShareText'],
  'sehir-dedektifi/eski.html': ['button#daily', 'select#duration', 'input#challengeUrl']
};

function inventory(source) {
  const pages = JSON.parse(source.match(/const\s+pages\s*=\s*(\[[\s\S]*?\]);/)[1]);
  assert.equal(new Set(pages).size, pages.length, 'duplicate route');
  assert(pages.includes('dolmus-oyunu/yokus.html'), 'Yokus missing');
  assert(pages.length >= 53, 'route count fell');
  for (const p of pages) assert(/^[\w/-]+\.html$/.test(p), p);
  for (const required of ['satranc-aksam-masasi/index.html', 'dolmus-oyunu/klasik/index.html', 'online/index.html', 'yayinci-oyunlari/orijinal.html'])
    assert(pages.includes(required), required+' missing');
  const special = pages.filter(p => /\/(eski|online|ranked|yayin)\.html$/.test(p));
  assert.deepEqual(special.sort(), Object.keys(targets).sort(), 'review special routes');
  return pages;
}

// A virtual origin with no HTTP server. No request is ever continued.
function asset(url, method, type, page) {
  const u = new URL(url);
  if (method !== 'GET' || u.origin !== origin) return null;
  if (type === 'document' && u.pathname === '/' + page) return page;
  if (type === 'stylesheet' && /^\/[\w/-]+\.css$/.test(u.pathname)) return u.pathname.slice(1);
  return null;
}

function preflight(pages, get = read) {
  const css = new Set();
  let count = 0;
  for (const p of pages) {
    const html = get(p).replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert(/<(button|canvas)\b|role=["']button["']/i.test(html), p);
    for (const selector of targets[p] || []) {
      const [tag, id] = selector.split('#');
      const re = new RegExp('<'+tag+'\\b[^>]*\\sid=["\']'+id+'["\']','gi');
      assert.equal((html.match(re) || []).length, 1, p+' '+selector);
      count++;
    }
    const baseHref = html.match(/<base\b[^>]*\shref=["']([^"']*)["']/i)?.[1] ?? '';
    const base = new URL(baseHref, origin+'/'+p);
    assert.equal(base.origin, origin, p+' external base');
    for (const [link] of html.matchAll(/<link\b[^>]*>/gi)) {
      if (!/rel=["']stylesheet["']/i.test(link)) continue;
      const href = link.match(/href=["']([^"']+)/i)[1];
      const url = new URL(href, base);
      if (url.origin !== origin) continue;
      const file = asset(url, 'GET', 'stylesheet', p);
      assert(file && get(file).trim(), p+' '+href);
      css.add(file);
    }
  }
  return {pages:pages.length, special:Object.keys(targets).length, targets:count, css:css.size};
}

// Executed in the page. Desktop WebKit may lack the iOS callout property.
function inspect(required) {
  const all = s => [...document.querySelectorAll(s)];
  const errors = [];
  const callout = CSS.supports('-webkit-touch-callout', 'none');
  const controls = all('button,[role="button"],canvas');
  const fields = all('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-kuzgun-selectable]');
  if (!controls.length) errors.push('no controls');
  for (const s of required) if (all(s).length !== 1) errors.push(s);
  const sheets = all('head link[rel="stylesheet"]');
  if (sheets.some(e => new URL(e.href).origin === location.origin && !e.sheet)) errors.push('local stylesheet missing');
  if (sheets.filter(e => e.getAttribute('href') === '/portal/game-touch.css?v=1' &&
      e.sheet && !e.sheet.disabled && e.sheet.cssRules.length).length !== 1) errors.push('touch CSS');
  function check(e, select, menu) {
    const style = getComputedStyle(e);
    const value = style.userSelect || style.webkitUserSelect;
    const actual = style.getPropertyValue('-webkit-touch-callout');
    if ((select && value !== select) || (callout && actual !== menu))
      errors.push([e.id || e.tagName, value, actual, select, menu]);
  }
  for (const e of [document.body, ...controls]) check(e, 'none', 'none');
  for (const e of fields) check(e, 'text', 'default');
  for (const e of all('a[href]:not([role="button"])')) check(e, null, 'default');
  return {controls:controls.length, fields:fields.length, callout, errors};
}

async function tapControl(page, required) {
  const selector = required[0];
  const target = page.locator(selector);
  await target.evaluate(button => {
    window.qaEvents = [];
    for (const name of ['touchstart', 'touchend', 'click'])
      button.addEventListener(name, e => {
        if (e.isTrusted) window.qaEvents.push(name);
        if (name === 'click') e.preventDefault();
      });
  });
  await target.tap({timeout:3000});
  await page.waitForFunction(() => window.qaEvents.includes('click'), null, {timeout:1500});
  assert.deepEqual(await page.evaluate(() => [...window.qaEvents, String(getSelection())]),
    ['touchstart','touchend','click','']);
  return selector;
}

async function run(pages, engine) {
  assert(['webkit','chromium'].includes(engine));
  const driver = require('playwright')[engine];
  const browser = await driver.launch(engine === "webkit" ? { executablePath: driver.executablePath() } : {});
  let passed = 0, special = 0;
  try {
    for (const p of pages) {
      const ctx = await browser.newContext({viewport:{width:390,height:844},
        deviceScaleFactor:3, isMobile:true, hasTouch:true, serviceWorkers:'block'});
      try {
        await ctx.routeWebSocket(/.*/, ws => ws.close());
        await ctx.route('**/*', route => {
          const req = route.request();
          const file = asset(req.url(), req.method(), req.resourceType(), p);
          if (!file) return route.abort();
          const disk = path.join(root, file);
          if (!fs.existsSync(disk) || !fs.realpathSync(disk).startsWith(fs.realpathSync(root)+path.sep))
            return route.abort();
          return route.fulfill({path:disk, headers:{
            'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'none'",
            'X-DNS-Prefetch-Control':'off'
          }});
        });
        const page = await ctx.newPage();
        const url = origin+'/'+p+'?hrafel_qa=1';
        const response = await page.goto(url, {timeout:12000});
        assert(response?.ok() && page.url() === url);
        const result = await page.evaluate(inspect, targets[p] || []);
        assert.deepEqual(result.errors, []);
        if (targets[p]) result.tap = await tapControl(page, targets[p]);
        console.log('PASS', engine, p, JSON.stringify(result));
        passed++;
        if (targets[p]) special++;
      } catch (e) {
        console.error('FAIL', engine, p, e.message);
      } finally { await ctx.close(); }
    }
  } finally { await browser.close(); }
  console.log(engine, passed+'/'+pages.length, 'special', special+'/'+Object.keys(targets).length);
  assert.equal(passed, pages.length);
}

if (require.main === module) {
  const pages = inventory(read('portal/tests/game-touch.cjs'));
  console.log('Preflight', preflight(pages));
  if (process.argv[2] !== '--check')
    run(pages, process.argv[2] || 'webkit').catch(e => { console.error(e); process.exitCode = 1; });
}
module.exports = { inventory, asset, preflight, read, inspect, targets, tapControl };
