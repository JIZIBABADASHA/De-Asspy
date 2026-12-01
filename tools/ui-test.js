// De-Asspy panel behaviour test, in a real browser with MIKU's mock host (no player needed).
//   node tools/ui-test.js <MIKU wwwroot> [engine: chromium|webkit]
// Run by MIKU's tools/regress.sh. The EQ lives in MIKU's EQ card (進階 view, Dsp.v 3): MIKU's bands and this
// module's per-channel bands as one list. Checks that a band moves to the stage when it needs it (a channel), that the
// card's switch is the bands' switch, and that 單獨聽 (hold to solo a band) always ends with the confirmed
// settings sent again (let go normally, after the panel was redrawn while held, by keyboard, after the drawer closed,
// when the window lost focus), and that a redraw while held (the host redraws after every preview) does not end it.
const fs = require('fs'), path = require('path');
const [root, engine = 'chromium'] = process.argv.slice(2);
if (!root) { console.error('usage: node tools/ui-test.js <MIKU wwwroot> [chromium|webkit]'); process.exit(2); }
const web = path.join(__dirname, '..', 'web');
const mock = fs.readFileSync(path.join(root, '..', 'tools', 'ui-sweep', 'mock.js'), 'utf8');
const pw = (() => { try { return require(require.resolve('playwright', { paths: [path.join(root, '..', 'tools', 'ui-sweep')] })); } catch { return require('playwright'); } })();
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };

(async () => {
  // the engine asked for, else whichever one is installed
  let b; try { b = await pw[engine].launch(); } catch { b = await pw[engine === 'webkit' ? 'chromium' : 'webkit'].launch(); }
  const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'miku.test') return route.fulfill({ status: 404, body: '' });
    let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    let base = root; if (p.startsWith('/ext/')) { base = web; p = p.slice(4); }
    const f = path.join(base, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.addInitScript(mock => {
    localStorage.setItem('miku.dsp.eqView', 'adv');
    (0, eval)(mock);
    const call = Mock.call.bind(Mock), types = s => s.bands.map(x => x.type).join('/');
    let ps = { on: true, abSlot: 'A', bandsB: [], bandsOn: true, linearPhase: false, autoPreamp: true, ir: { on: false, path: '', gain: 0 },
      bands: [{ on: true, type: 'PK', ch: 'LR', fc: 120, gain: 3, q: 1, slope: 12 }, { on: true, type: 'HSC', ch: 'S', fc: 8000, gain: 2, q: 0.7, slope: 12 }],
      comp: { on: false, lo: 200, hi: 3000, attack: 10, release: 150, bands: [0, 1, 2].map(() => ({ threshold: -24, ratio: 2, makeup: 0 })) },
      space: { on: false, head: 'sadie-d1', angle: 30, room: 0.3, amount: 0.4, size: 1, timbre: 'original' } };
    window.__calls = []; window.__saved = types(ps);
    Mock.call = (m, a) => {
      if (m === 'ready') return call(m, a).then(r => {
        r.extensions = [{ id: 'prodsp', scripts: ['/ext/prodsp-hrtf.js', '/ext/prodsp-eq.js', '/ext/prodsp.js'], styles: ['/ext/prodsp.css'] }];
        Object.assign(r.settings.dsp, { enabled: true, eqOn: true, autoPreamp: true, bands: [{ on: true, type: 'PK', fc: 1000, gain: 2, q: 1 }] });
        return r;
      });
      if (m === 'dsp') window.__dsp = a.eqOn ? 'on' : 'off';
      if (m === 'ext.prodsp.get') return Promise.resolve({ settings: JSON.parse(JSON.stringify(ps)), ready: true, status: [] });
      if (m === 'ext.prodsp.heads') return Promise.resolve({ heads: [] });
      if (m === 'ext.prodsp.preview') { window.__calls.push('preview:' + types(a.settings)); setTimeout(() => Dsp.render(), 20); return Promise.resolve({}); }   // like the host: the stage's change redraws the panel
      if (m === 'ext.prodsp.set') { window.__calls.push('set:' + types(a.settings)); window.__bandsOn = a.settings.bandsOn; ps = a.settings; return Promise.resolve({ status: [] }); }
      return call(m, a);
    };
  }, mock);
  await page.goto('http://miku.test/index.html?ui={}&platform=windows&play=1#/home', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const openPanel = async () => { await page.evaluate(() => { if (Drawer.open !== 'dsp') Drawer.toggle('dsp'); Dsp.setOpen('eq', true); Dsp.render(); }); await page.waitForTimeout(600); };
  await openPanel();
  const saved = await page.evaluate(() => window.__saved);
  let bad = 0;
  const verdict = async name => {
    await page.waitForTimeout(250);
    const c = await page.evaluate(() => window.__calls.splice(0));
    const eq = await page.evaluate(() => window.__dsp);   // MIKU's own EQ is back on too
    const ok = c[0] && c[0].startsWith('preview:') && c[c.length - 1] === 'set:' + saved && eq === 'on';
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${c.join(' , ') || '(nothing sent)'}; MIKU EQ ${eq}`);
  };
  // still held: only the preview was sent, and the (maybe redrawn) button shows it — unless the hold was meant to end
  const held = async name => {
    if (/drawer closed|loses focus/.test(name)) return;
    const r = await page.evaluate(() => ({ c: window.__calls.slice(), on: !!document.querySelector('.pq-solo.on'), eq: window.__dsp }));
    const ok = r.c.length === 1 && r.c[0].startsWith('preview:') && r.on && r.eq === 'off';
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (while held): ${r.c.join(' , ')}${r.on ? '' : ' (button not shown held)'}`);
  };
  const hold = async (name, mid) => {
    const el = await page.$('.pq-solo'); await el.scrollIntoViewIfNeeded(); const r = await el.boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.waitForTimeout(120);
    await mid(); await page.waitForTimeout(120);
    await held(name); await page.mouse.up(); await verdict(name);
  };
  // one list: MIKU's band first, then the stage's
  const list = await page.evaluate(() => [...document.querySelectorAll('.pq-chip:not(.pq-add)')].length);
  const one = list === 3; if (!one) bad++;
  console.log(`${one ? 'ok  ' : 'FAIL'} one list of MIKU's and the stage's bands: ${list} chips`);
  await hold('hold, let go', async () => {});
  await hold('hold, panel redrawn, let go', () => page.evaluate(() => Dsp.render()));
  await hold('hold, panel redrawn 3 times, let go', () => page.evaluate(() => { Dsp.render(); Dsp.render(); Dsp.render(); }));
  await page.focus('.pq-solo'); await page.keyboard.down(' '); await page.waitForTimeout(120);
  await page.evaluate(() => Dsp.render()); await page.waitForTimeout(120); await held('space held, panel redrawn'); await page.keyboard.up(' ');
  await verdict('space held, panel redrawn, space up');
  await hold('hold, drawer closed, let go', () => page.evaluate(() => Drawer.toggle('dsp')));
  await openPanel();
  await hold('hold, window loses focus, let go', () => page.evaluate(() => window.dispatchEvent(new Event('blur'))));
  // a band set to one channel moves from MIKU's EQ to the stage (and back to both: back to MIKU's)
  const moved = async (ch, want) => {
    await page.evaluate(() => { window.__calls = []; document.querySelectorAll('.pq-chip')[0].click(); });
    await page.waitForTimeout(150);
    await page.evaluate(ch => [...document.querySelectorAll('.pq-ed .seg button')].find(b => b.textContent === ch).click(), ch);
    await page.waitForTimeout(250);
    const r = await page.evaluate(() => ({ host: App.settings.dsp.bands.map(b => b.type + b.fc).join('/'), c: window.__calls.slice(-1)[0] || '' }));
    const ok = r.host === want.host && r.c === 'set:' + want.stage;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} band set to ${ch}: MIKU ${r.host || '(none)'}, stage ${r.c}`);
  };
  // (the stage's own both-channel peak at 120 Hz moves to MIKU's EQ at the first change: MIKU's cores play it)
  await moved('L', { host: 'PK120', stage: 'PK/HSC' });
  await moved('L+R', { host: 'PK1000/PK120', stage: 'HSC' });
  // the card's switch is the bands' switch
  await page.evaluate(() => { window.__calls = []; document.querySelector('.dsp-card[data-key="eq"] h3 .switch').click(); });
  await page.waitForTimeout(300);
  const off = await page.evaluate(() => ({ eqOn: App.settings.dsp.eqOn, sent: window.__calls.filter(x => x.startsWith('set:')).length }));
  const offOk = off.eqOn === false && off.sent > 0;
  if (!offOk) bad++;
  console.log(`${offOk ? 'ok  ' : 'FAIL'} EQ switched off: the stage's bands follow (${off.sent} sent)`);
  if (errs.length) { bad++; console.log('FAIL page errors:\n  ' + [...new Set(errs)].join('\n  ')); }
  await b.close();
  console.log(bad ? `FAIL ${bad}` : 'PASS');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
