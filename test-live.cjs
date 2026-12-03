const { chromium } = require('@playwright/test');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const logs = [];
    page.on('console', message => {
        const text = message.text();
        if (/WebMods|Folium:/.test(text) || message.type() === 'error') logs.push(`${message.type()}: ${text.slice(0, 240)}`);
    });
    page.on('pageerror', error => logs.push(`PAGEERROR ${error.message}`));
    await page.goto('https://folia-ce.cn/');
    await page.waitForTimeout(12000);
    await page.locator('button[title=选项]').first().click();
    await page.waitForTimeout(700);
    await page.getByText('模组', { exact: true }).last().click();
    await page.waitForTimeout(800);
    const switches = page.locator('[data-settings-row] button[role=switch]');
    const total = await switches.count();
    let checked = 0;
    for (let index = 0; index < total; index += 1) {
        if (await switches.nth(index).getAttribute('aria-checked') === 'true') checked += 1;
    }
    console.log('SWITCHES', total, 'CHECKED', checked);
    console.log('HAS_LIZI', (await page.locator('body').innerText()).includes('LIZI 001 粒子歌词'));
    console.log('LOGS', logs.slice(0, 8).join('\n'));
    await browser.close();
})();
