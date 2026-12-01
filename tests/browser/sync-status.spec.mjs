import AxeBuilder from '@axe-core/playwright';
import { test, expect, expectSection } from './fixtures.mjs';
import { mockCatalog, repo } from './data/catalog.mjs';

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

for (const [status, label, message] of [
  ['success', 'Synced', 'The project list was updated.'],
  ['failure', 'Sync failed', 'The project list could not be updated.']
]) {
  test('R-SYNC-UI-01 | Projects shows the published ' + status + ' in English', async ({ page }) => {
    const lastUpdated = '2026-11-30T15:31:11.066Z';
    const completedAt = status === 'success' ? lastUpdated : '2026-12-01T09:40:12.000Z';
    await mockCatalog(page, {
      'github-meta.json': { lastUpdated, counts: { total: 1 }, lastAttempt: { status, completedAt } },
      'github-repos.json': [{ ...repo('example'), updatedAt: lastUpdated }]
    });
    await page.goto('/#projects');
    const host = page.locator('#proj-updated');
    const button = host.getByRole('button');
    await expect(host.locator('.sync-badge-status')).toHaveText(label);
    await button.click();
    const repository = host.getByRole('link', { name: 'example', exact: true });
    await expect(repository).toHaveAttribute('href', 'https://github.com/fixture/example');
    await expect(repository.locator('.repo-folder[aria-hidden="true"]')).toBeVisible();
    await expect(host.locator('.sync-card')).toHaveAttribute('lang', 'en');
    await expect(host.locator('.sync-card-result')).toHaveText(message);
    await expect(host.locator('time')).toHaveAttribute('datetime', lastUpdated);
  });
}

for (const [status, label, en, tr] of [
  ['success', 'Synced', 'The article list was verified.', 'Yazı listesi doğrulandı.'],
  ['failure', 'Sync failed', 'The article list could not be updated.', 'Yazı listesi güncellenemedi.']
]) {
  test('R-SYNC-UI-06 | Blog localizes the published ' + status + ' while retaining the article date', async ({ page }) => {
    const lastUpdated = '2026-11-10T14:30:46.684Z';
    await mockCatalog(page, { 'meta.json': {
      lastUpdated, counts: { total: 6 }, lastAttempt: { status, completedAt: '2026-11-30T16:28:13.000Z' }
    } });
    await page.goto('/#blog');
    const host = page.locator('#blog-updated');
    await expect(host.locator('.sync-badge-status')).toHaveText(label);
    await expect(host.locator('.sync-card-title')).toHaveText('Systems EN');
    for (const [lang, message] of [['TR', tr], ['EN', en]]) {
      await page.locator('#blog-lang-toggle').getByRole('button', { name: lang, exact: true }).click();
      await host.getByRole('button').click();
      await expect(host.locator('.sync-card-result')).toHaveText(message);
      await expect(host.locator('.sync-card-language')).toBeVisible();
      const badge = host.locator('.sync-card-language');
      await expect(badge.locator('[aria-hidden="true"]')).toHaveText('EN');
      await expect(badge).toMatchAriaSnapshot('- text: English article');
      await expect(host.locator('.sync-card-entry')).toHaveAttribute('hreflang', 'en');
      await expect(host.locator('time')).toHaveAttribute('datetime', lastUpdated);
      await host.getByRole('button').press('Escape');
    }
  });
}

for (const reducedMotion of ['no-preference', 'reduce']) {
  test('R-SYNC-UI-04 | activating the repository link with motion preference ' + reducedMotion, async ({ page, context }, info) => {
    const item = { ...repo('example'), updatedAt: '2026-11-30T15:31:11.066Z' };
    await mockCatalog(page, { 'github-repos.json': [item] });
    await context.route(item.url, route => route.fulfill({ contentType: 'text/html', body: '<title>Example repository</title>' }));
    await page.emulateMedia({ reducedMotion });
    await page.goto('/#projects');
    await expectSection(page, 'projects');
    const host = page.locator('#proj-updated');
    await host.getByRole('button').click();
    const link = host.getByRole('link', { name: 'example', exact: true });
    if (!info.project.use.hasTouch && await page.evaluate(() => matchMedia('(hover: hover)').matches)) {
      const flap = link.locator('.repo-flap');
      const papers = link.locator('.repo-sheet');
      await link.hover();
      if (reducedMotion === 'no-preference') {
        await expect(flap).not.toHaveCSS('transform', 'none');
        await expect(papers.first()).not.toHaveCSS('transform', 'none');
        await expect(papers.last()).not.toHaveCSS('transform', 'none');
      } else {
        await expect(flap).toHaveCSS('transform', 'none');
        await expect(papers.first()).toHaveCSS('transform', 'none');
      }
    }
    // Capture the activation animations before the new tab takes focus.
    await link.evaluate(el => el.addEventListener('click', () => {
      const layers = [...el.querySelector('.repo-folder').children];
      el.dataset.animatedLayers = String(layers.filter(layer =>
        layer.getAnimations().some(animation => animation.constructor.name === 'Animation')).length);
    }, { once: true }));
    const opening = page.waitForEvent('popup');
    if (reducedMotion === 'reduce') await link.press('Enter');
    else if (info.project.use.hasTouch) await link.tap();
    else await link.click();
    const destination = await opening;
    await expect(destination).toHaveURL(item.url);
    await expect(host.locator('.sync-card-entry')).toHaveAttribute('data-animated-layers', reducedMotion === 'reduce' ? '0' : '3');
    await destination.close();
  });
}
