import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 49162, strictPort: true } });
const origin = 'http://127.0.0.1:49162';
let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1220, height: 970 } });
  const external = [];
  await context.route('**/*', route => {
    const url = route.request().url();
    if (new URL(url).origin === origin) return route.continue();
    external.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  await page.goto(origin);
  if (process.env.SCAMSHIELD_CAPTURE) await page.screenshot({ path: 'dist/demo-input.png' });
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.getByRole('button', { name: 'Check message' }).click();
  await page.getByRole('heading', { name: 'Pause and verify' }).waitFor();
  assert.equal(await page.locator('mark').count(), 4);
  if (process.env.SCAMSHIELD_CAPTURE) await page.screenshot({ path: 'docs/message-check.png', fullPage: true });
  await page.getByLabel('Guidance language').selectOption('mr');
  await page.getByRole('heading', { name: 'थांबा आणि पडताळणी करा' }).waitFor();
  await page.getByLabel('Guidance language').selectOption('hi');
  await page.getByRole('heading', { name: 'रुकें और पुष्टि करें' }).waitFor();
  await page.getByLabel('Guidance language').selectOption('en');

  // Render a synthetic screenshot. The production OCR path receives a real PNG.
  const fixture = await context.newPage();
  await fixture.setContent('<body style="margin:30px;font:32px Arial;color:#131a23;background:white">Stay on this call.<br>Transfer money to a safe account.</body>');
  const image = await fixture.screenshot({ clip: { x: 0, y: 0, width: 780, height: 155 } });
  await fixture.close();
  await page.getByLabel('Read an English screenshot').setInputFiles({ name: 'example.png', mimeType: 'image/png', buffer: image });
  await page.getByText('Text extracted.', { exact: false }).waitFor({ timeout: 35000 });
  assert.match(await page.getByLabel('Message', { exact: true }).inputValue(), /Transfer money to a safe account/i);
  await page.getByRole('button', { name: 'Check message' }).click();
  assert.equal(await page.locator('mark').count(), 2);
  if (process.env.SCAMSHIELD_CAPTURE) await page.screenshot({ path: 'docs/screenshot-check.png', fullPage: true });
  await page.getByLabel('Message', { exact: true }).fill('Your library book is ready for pickup.');
  await page.getByRole('button', { name: 'Check message' }).click();
  await page.getByRole('heading', { name: 'No configured warning signs found' }).waitFor();
  assert.deepEqual(external, []);
  console.log('Verified text warnings, language changes, local screenshot OCR, and no external requests.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
