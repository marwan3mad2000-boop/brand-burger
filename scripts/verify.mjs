import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:4173';
const OUT = 'screenshots';
const KITCHEN = process.env.KITCHEN_KEY || 'gamr-kitchen';
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name, opts = {}) {
  const path = `${OUT}/${name}.jpg`;
  await page.screenshot({ path, type: 'jpeg', quality: 82, ...opts });
  console.log('shot', path);
}

async function scrollToY(page, y) {
  await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
  await sleep(450);
}

async function scrollToSection(page, id) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: 'instant' });
  }, id);
  await sleep(600);
}

async function run(label, width, height) {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars']
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 600, hasTouch: width < 600 });

  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));

  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  const loadMs = Date.now() - t0;
  await page.evaluate(() => document.fonts.ready);
  await sleep(700);

  // hero at top
  await scrollToY(page, 0);
  await shot(page, `${label}-01-hero`);

  // hero scrubbed
  const heroInfo = await page.evaluate(() => {
    const hero = document.querySelector('.hero');
    return { height: hero.offsetHeight, vh: window.innerHeight };
  });
  const runway = heroInfo.height - heroInfo.vh;
  await scrollToY(page, Math.round(runway * 0.55));
  await shot(page, `${label}-02-hero-scrolled`);
  const heroState = await page.evaluate(() => {
    const st = document.querySelector('.hero-stage');
    return {
      p: getComputedStyle(st).getPropertyValue('--p').trim(),
      live: st.classList.contains('is-live'),
      cta: st.classList.contains('is-cta'),
      titleVisible: getComputedStyle(document.querySelector('.hero-title span > i')).transform
    };
  });

  // selector
  await scrollToSection(page, '#signature');
  await shot(page, `${label}-03-selector`);
  const picks = await page.$$('.pick');
  if (picks[2]) {
    await picks[2].click();
    await sleep(700);
    await shot(page, `${label}-04-selector-swapped`);
  }
  const pickName = await page.$eval('.pick.is-active .pick-name', (el) => el.textContent.trim());
  const stageSrc = await page.$eval('.pick-photo img', (el) => el.getAttribute('src'));

  // menu
  await scrollToSection(page, '#menu');
  await sleep(400);
  await shot(page, `${label}-05-menu`);
  const cards = await page.$$('.card');
  const cardCount = cards.length;
  if (cards[3]) {
    await cards[3].$eval('.add-btn', (b) => b.click());
    await sleep(500);
  }
  // category tab
  const tabs = await page.$$('.tab');
  if (tabs[1]) { await tabs[1].click(); await sleep(500); await shot(page, `${label}-06-menu-filtered`); }
  const filteredCount = (await page.$$('.card')).length;
  if (tabs[0]) { await tabs[0].click(); await sleep(300); }

  // story
  await scrollToSection(page, '#story');
  await shot(page, `${label}-07-story`);

  // cart + checkout
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(300);
  await page.click('.cart-btn');
  await sleep(700);
  await shot(page, `${label}-08-cart`);
  const cartLines = (await page.$$('.line')).length;

  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.drawer-foot .btn')].find((b) => b.textContent.includes('كمّل'));
    btn?.click();
  });
  await sleep(500);
  await shot(page, `${label}-09-checkout`);

  // fill and submit
  await page.type('#f-name', 'مروان عماد');
  await page.type('#f-phone', '01012345678');
  await page.type('#f-address', 'شارع محمد عيد، عمارة ١٢، الدور التالت');
  await sleep(200);
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.drawer-foot .btn')].find((b) => b.textContent.includes('أكد'));
    btn?.click();
  });
  await sleep(1600);
  await shot(page, `${label}-10-order-placed`);
  const code = await page.$eval('.order-code', (el) => el.textContent.trim()).catch(() => null);

  let statusFlip = null;
  if (code) {
    const res = await fetch(`${BASE}/api/orders/${code}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-kitchen-key': KITCHEN },
      body: JSON.stringify({ status: 'grilling' })
    });
    statusFlip = res.status;
    await sleep(300);
    await page.evaluate(() => document.querySelector('.drawer-head .icon-btn')?.click());
    await sleep(300);
    await page.evaluate((c) => {
      const input = document.querySelector('.track-form input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, c);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, code);
    await sleep(200);
    await page.evaluate(() => document.querySelector('.track-form button')?.click());
    await sleep(1600);
    await shot(page, `${label}-11-tracking`);
  }

  // footer
  await page.evaluate(() => document.querySelector('.drawer-head .icon-btn')?.click());
  await sleep(300);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await sleep(500);
  await shot(page, `${label}-12-footer`);

  // layout checks
  const layout = await page.evaluate(() => {
    const de = document.documentElement;
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > window.innerWidth + 1.5 || r.left < -1.5)) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.position === 'sticky') continue;
        offenders.push({ tag: el.tagName, cls: el.className?.toString().slice(0, 40), left: Math.round(r.left), right: Math.round(r.right) });
      }
    }
    return {
      scrollWidth: de.scrollWidth,
      innerWidth: window.innerWidth,
      offenders: offenders.slice(0, 8)
    };
  });

  const perf = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const imgBytes = res.filter((r) => r.initiatorType === 'img').reduce((n, r) => n + (r.encodedBodySize || 0), 0);
    return {
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      load: Math.round(nav.loadEventEnd),
      requests: res.length,
      imgBytes: Math.round(imgBytes / 1024)
    };
  });

  await browser.close();
  return { label, loadMs, heroState, pickName, stageSrc, cardCount, filteredCount, cartLines, code, statusFlip, layout, perf, consoleErrors };
}

const desktop = await run('desktop', 1440, 900);
const mobile = await run('mobile', 390, 844);

console.log(JSON.stringify({ desktop, mobile }, null, 2));
