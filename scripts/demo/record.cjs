// Silent demo of /start-project, recorded with a CDP screencast (sharp frames) and a visible cursor.
// Backend calls are mocked so nothing is generated, saved or emailed for real.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = '/home/user/demo/frames';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const V1 = fs.readFileSync('/home/user/demo/proto_v1.html', 'utf8');
const V2 = fs.readFileSync('/home/user/demo/proto_v2.html', 'utf8');

const CURSOR = `
(() => {
  const add = () => {
    if (document.getElementById('demo-cursor')) return;
    const c = document.createElement('div');
    c.id = 'demo-cursor';
    c.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9.8 19z" fill="#fff" stroke="#0B1120" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0px', top: '0px', zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(960px, 700px)', transition: 'none', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.5))' });
    const ring = document.createElement('div');
    ring.id = 'demo-ring';
    Object.assign(ring.style, { position: 'fixed', left: '-22px', top: '-22px', width: '44px', height: '44px', borderRadius: '50%', border: '3px solid #29B5E8', zIndex: 2147483646, pointerEvents: 'none', opacity: '0' });
    document.body.appendChild(ring);
    document.body.appendChild(c);
    let x = 960, y = 700;
    window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; c.style.transform = 'translate(' + (x - 4) + 'px,' + (y - 2) + 'px)'; }, true);
    window.addEventListener('mousedown', () => {
      ring.style.transition = 'none'; ring.style.opacity = '1'; ring.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(.4)';
      requestAnimationFrame(() => { ring.style.transition = 'transform .45s ease-out, opacity .45s ease-out'; ring.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(1.3)'; ring.style.opacity = '0'; });
    }, true);
  };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    localStorage.setItem('ynk-lang', 'en');
    localStorage.setItem('ynk_cookie_consent', JSON.stringify({ choice: 'essential', timestamp: new Date().toISOString() }));
    sessionStorage.clear();
  });
  await ctx.addInitScript(CURSOR);
  let polls = 0;
  let version = 0;
  await ctx.route('https://script.google.com/**', async (route) => {
    let body = {};
    try { body = JSON.parse(route.request().postData() || '{}'); } catch {}
    const reply = (o) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
    switch (body.action) {
      case 'prototype': polls = 0; version += 1; return reply({ ok: true, pending: true, job: 'demo-' + version, trial: { token: 't', left: 3 - version } });
      case 'prototypeStatus':
        polls += 1;
        if (polls < (version === 1 ? 2 : 1)) return reply({ ok: true, pending: true });
        return reply({ ok: true, html: version === 1 ? V1 : V2, title: 'Maison Pain, Kinshasa bakery', trial: { token: 't', left: 3 - version } });
      case 'ticket': return reply({ ok: true, id: 'YNK-IDEA-2412' });
      default: return reply({ ok: true, paused: {} });
    }
  });
  // Keep analytics and other third-party calls quiet.
  await ctx.route(/googletagmanager|google-analytics|clarity\.ms/, (r) => r.abort());

  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  let n = 0;
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(OUT, String(n++).padStart(6, '0') + '.jpg');
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });

  await page.goto('http://localhost:5173/start-project', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });

  const wait = (ms) => page.waitForTimeout(ms);
  const move = async (sel, steps = 30) => {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const b = await el.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps });
    return el;
  };
  const scrollTo = async (sel, offset = 120, ms = 1200) => {
    await page.evaluate(({ sel, offset, ms }) => new Promise((done) => {
      const el = document.querySelector(sel);
      const y0 = window.scrollY;
      const y1 = el.getBoundingClientRect().top + window.scrollY - offset;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        window.scrollTo(0, y0 + (y1 - y0) * e);
        p < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    }), { sel, offset, ms });
  };
  const type = async (sel, text, delay = 45) => {
    const el = await move(sel);
    await page.mouse.down(); await page.mouse.up();
    await el.focus();
    await page.keyboard.type(text, { delay });
  };

  // 1. Hero
  await page.mouse.move(1500, 760, { steps: 1 });
  await wait(2200);
  // 2. Idea Studio
  await scrollTo('#studio', 90, 1400);
  await wait(900);
  await type('textarea.is-idea', 'A website for my bakery in Kinshasa with a menu, online pre-orders and a warm, modern look.', 38);
  await wait(500);
  await move('.is-input-row button');
  await page.locator('.is-input-row button').click();
  await wait(1200);
  // loader is visible; let it run
  await page.waitForSelector('.is-frame', { timeout: 30000 });
  await wait(600);
  await scrollTo('.is-result', 80, 1200);
  await wait(1800);
  // scroll inside the prototype
  const fb = await page.locator('.is-frame').boundingBox();
  await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2, { steps: 20 });
  for (let i = 0; i < 14; i++) { await page.mouse.wheel(0, 60); await wait(45); }
  await wait(900);
  for (let i = 0; i < 14; i++) { await page.mouse.wheel(0, -60); await wait(30); }
  await wait(500);
  // 3. Refine
  await scrollTo('.is-refine', 520, 1000);
  await type('.is-refine input', 'Make it green and add a contact section', 42);
  await wait(400);
  await move('.is-refine button');
  await page.locator('.is-refine button').click();
  await page.waitForFunction(() => document.querySelector('.is-version')?.textContent === 'v2', null, { timeout: 30000 });
  await wait(400);
  await scrollTo('.is-result', 80, 1000);
  await wait(1500);
  const fb2 = await page.locator('.is-frame').boundingBox();
  await page.mouse.move(fb2.x + fb2.width / 2, fb2.y + fb2.height / 2, { steps: 20 });
  for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 70); await wait(40); }
  await wait(1400);
  // 4. Save as a ticket
  await scrollTo('.is-ticket', 200, 1200);
  await wait(500);
  await type('.is-ticket input[autocomplete="name"]', 'Amani K.', 60);
  await type('.is-ticket input[type="email"]', 'amani@example.com', 40);
  await wait(300);
  await move('.is-ticket button[type="submit"]');
  await page.locator('.is-ticket button[type="submit"]').click();
  await page.waitForSelector('.is-ticket-done', { timeout: 10000 });
  await wait(2200);
  // 5. Next steps
  await scrollTo('.is-next', 380, 1000);
  await wait(1200);
  await move('.is-next .btn-ghost', 25);
  await wait(500);
  await page.locator('.is-next .btn-ghost').click();
  await wait(1600);
  // 6. Brief: pick what to build
  const tracks = page.locator('.sp-tracks button');
  for (const i of [2, 3]) {
    const b = await tracks.nth(i).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 22 });
    await tracks.nth(i).click();
    await wait(600);
  }
  await wait(1600);

  await cdp.send('Page.stopScreencast');
  await wait(300);
  fs.writeFileSync('/home/user/demo/frames.json', JSON.stringify(frames));
  console.log('frames', frames.length, 'seconds', (frames[frames.length - 1].t - frames[0].t).toFixed(1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
