import { chromium } from '@playwright/test';
import fs from 'node:fs';

fs.mkdirSync('shots', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => logs.push(`[console:${m.type()}] ${m.text()}`.slice(0, 600)));
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
page.on('requestfailed', r => logs.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`));
page.on('response', r => { if (r.status() >= 400) logs.push(`[http ${r.status()}] ${r.url()}`); });

await page.goto(process.env.TARGET_URL || 'http://127.0.0.1:4173/', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(9000);
await page.screenshot({ path: 'shots/home.png' });
console.log('TITLE:', await page.title());
console.log('URL:', page.url());
console.log('BODY TEXT:', (await page.locator('body').innerText()).slice(0, 2500));
console.log('--- logs ---');
console.log(logs.slice(0, 150).join('\n'));
await browser.close();
