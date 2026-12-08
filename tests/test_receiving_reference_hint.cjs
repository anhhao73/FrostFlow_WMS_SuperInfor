/* Requires Playwright and Chromium. Use an isolated seeded app on loopback. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const port = Number(process.env.FROSTFLOW_TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('Set FROSTFLOW_TEST_PORT to an isolated seeded app on loopback');
}

const hints = {
  vi: 'Nhập hoặc quét mã lô / ASN',
  en: 'Enter or scan a lot / ASN code',
  ko: '로트 또는 ASN 코드를 입력하거나 스캔하세요',
  ja: 'ロットまたはASNコードを入力・スキャン',
  'zh-Hans': '输入或扫描批次码或 ASN 编号',
};
const screens = [
  ['/', '#match-ref', { width: 1365, height: 900 }],
  ['/mobile', '#match-ref', { width: 390, height: 844 }],
  ['/mobile/staff', '#m-match-ref', { width: 390, height: 844 }],
];

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  } : {});
  try {
    for (const [language, expected] of Object.entries(hints)) {
      const context = await browser.newContext();
      try {
        await context.addInitScript(locale => {
          localStorage.setItem('frostflow-language', locale);
        }, language);
        const page = await context.newPage();
        for (const [path, selector, viewport] of screens) {
          await page.setViewportSize(viewport);
          const response = await page.goto('http://127.0.0.1:' + port + path);
          assert.equal(response.status(), 200, path);
          assert.equal(await page.locator('html').getAttribute('lang'), language, path);
          const input = page.locator(selector);
          assert.equal(await input.getAttribute('placeholder'), expected, language + ' ' + path);
          assert.equal(await input.inputValue(), '', 'Hint must not insert an actual reference');
        }
      } finally {
        await context.close();
      }
    }
    console.log('Receiving code hint: 5 locales × dashboard, full mobile and staff mobile; no fixed example code');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
