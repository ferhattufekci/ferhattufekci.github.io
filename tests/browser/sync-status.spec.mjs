import AxeBuilder from '@axe-core/playwright';
import { test, expect, expectSection } from './fixtures.mjs';
import { mockCatalog } from './data/catalog.mjs';

test('R-SYNC-UI-03 | disclosure stays read-only and preserves catalog details when metadata cannot be loaded', async ({ page }) => {
  await mockCatalog(page, { 'meta.json': 'network-error', 'github-meta.json': 'malformed-json' });
  await page.goto('/#blog');
  for (const [section, provider, id] of [['blog', 'Medium', '#blog-updated'], ['projects', 'GitHub', '#proj-updated']]) {
    await page.evaluate(hash => { location.hash = hash; }, section);
    await expectSection(page, section);
    const host = page.locator(id);
    const button = host.getByRole('button', { name: provider + ' sync information Unknown', exact: true });
    const requests = [];
    const record = request => {
      if (['fetch', 'xhr'].includes(request.resourceType()) || request.method() !== 'GET') requests.push(request.url());
    };
    await expect(button).toBeVisible();
    page.on('request', record);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(host.locator('.sync-card-profile')).toBeVisible();
    await expect(host.locator('.sync-card-clock')).toHaveText('Date unavailable');
    await expect(host.locator('.sync-card-result')).toHaveText('The result of the last update is unknown.');
    await button.press('Escape');
    await expect(host.locator('.sync-card')).toBeHidden();
    page.off('request', record);
    expect(requests).toEqual([]);
  }
});

test('R-SYNC-UI-04 | status and details remain readable with larger text and keyboard focus', async ({ page }) => {
  await page.goto('/#blog');
  await expectSection(page, 'blog');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const host = page.locator('#blog-updated');
  const button = host.getByRole('button');
  await page.keyboard.press('Tab');
  await button.focus();
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(button).toHaveCSS('outline-style', 'solid');
  for (const selector of ['.sync-badge-source', '.sync-badge-status', '.sync-badge-time', '.sync-card']) {
    await expect(host.locator(selector)).toBeInViewport({ ratio: 1 });
  }
  const violations = (await new AxeBuilder({ page }).include('#blog-updated')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations;
  expect(violations.map(rule => rule.id)).toEqual([]);
});

test('R-SYNC-UI-05 | the card fits a short viewport and its last link is reachable', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/#blog');
  await expectSection(page, 'blog');
  const host = page.locator('#blog-updated');
  await host.getByRole('button').click();
  const card = host.locator('.sync-card');
  await expect(card).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(card.locator('.sync-card-entry')).toBeFocused();
  await expect(card.locator('.sync-card-entry')).toBeInViewport({ ratio: 1 });
});
