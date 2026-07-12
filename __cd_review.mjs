import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const sections = ['hero','ai-model-photoshoot','ai-mis-assistant','ai-data-entry-operator','ai-calling-agent','ai-image-search'];

async function shootAll(prefix) {
  for (const id of sections) {
    const y = await page.evaluate((sid) => {
      const el = document.getElementById(sid);
      return el.getBoundingClientRect().top + window.scrollY;
    }, id);
    await page.evaluate((yy) => window.scrollTo({top: Math.max(0,yy - 40), behavior:'auto'}), y);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `/tmp/shots/cd-review/${prefix}-${id}.png` });
  }
  // end of page (footer check)
  await page.evaluate(() => window.scrollTo({top: document.body.scrollHeight, behavior:'auto'}));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `/tmp/shots/cd-review/${prefix}-end-of-page.png` });
}

await shootAll('light');

await page.evaluate(() => window.scrollTo({top:0, behavior:'auto'}));
await page.waitForTimeout(300);
await page.click('.theme-track');
await page.waitForTimeout(700);

await shootAll('dark');

await browser.close();
console.log('done');
