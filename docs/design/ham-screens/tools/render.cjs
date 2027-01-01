// Renders every page that gen5.py wrote to out/ as a PNG beside it.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = path.join(__dirname, 'out');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(out).filter((x) => x.endsWith('.html'))) {
    await p.goto('file://' + path.join(out, f));
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, f.replace('.html', '.png')), fullPage: true });
  }
  await b.close();
})();
