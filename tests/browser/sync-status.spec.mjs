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
    const button = host.getByRole('button', { name: provider + ' Sync Details Status Unknown', exact: true });
    const requests = [];
    const record = request => {
      if (['fetch', 'xhr'].includes(request.resourceType()) || request.method() !== 'GET') requests.push(request.url());
    };
    await expect(button).toBeVisible();
    page.on('request', record);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(host.locator('.sync-card-profile')).toBeVisible();
    await expect(host.locator('.sync-card-clock')).toHaveText('Date Unavailable');
    await expect(host.locator('.sync-card-result')).toHaveText('');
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
  ['success', 'Synced', ''],
  ['failure', 'Sync Failed', 'Showing previously saved content.']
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
    await expect(host.locator('.sync-card-result')).toBeVisible({ visible: status === 'failure' });
    await expect(host.locator('time')).toHaveAttribute('datetime', lastUpdated);
  });
}

for (const [status, label, message] of [
  ['success', 'Synced', ''],
  ['failure', 'Sync Failed', 'Showing previously saved content.']
]) {
  for (const language of ['tr', 'en']) {
    test(`R-SYNC-UI-06 | English Medium ${status} details keep the latest ${language} article across filters`, async ({ page }) => {
      const stamp = '2026-11-10T14:30:46.684Z';
      const title = language === 'tr' ? 'SLA ve SLO' : 'SLA and SLO';
      const url = 'https://medium.com/@fixture/latest-' + language;
      await mockCatalog(page, {
        'medium-systems.json': [{ title, lang: language, date: stamp, url }],
        'meta.json': { lastUpdated: stamp, counts: { total: 5 }, lastAttempt: { status, completedAt: '2026-11-30T16:28:13.000Z' } }
      });
      await page.goto('/#blog');
      const host = page.locator('#blog-updated');
      const badge = host.locator('.sync-card-language');
      for (const filter of ['all', 'tr', 'en', 'all']) {
        await page.locator(`#blog-lang-toggle [data-lang-filter="${filter}"]`).click();
        await host.getByRole('button').click();
        await expect(host.locator('.sync-card')).toHaveAttribute('lang', 'en');
        await expect(host.locator('.sync-badge-status')).toHaveText(label);
        await expect(host.locator('.sync-card-result')).toHaveText(message);
        await expect(host.locator('.sync-card-result')).toBeVisible({ visible: status === 'failure' });
        await expect(host.locator('.sync-card-latest-label')).toHaveText('Latest Article');
        await expect(badge).toBeVisible({ visible: filter !== language });
        if (filter !== language) {
          await expect(badge.locator('[aria-hidden="true"]')).toHaveText(language.toUpperCase());
          await expect(badge).toMatchAriaSnapshot(language === 'tr' ? '- text: Turkish article' : '- text: English article');
        }
        await expect(host.locator('.sync-card-entry')).toHaveAttribute('hreflang', language);
        await expect(host.locator('.sync-card-entry')).toHaveAttribute('href', url);
        await expect(host.locator('.sync-card-title')).toHaveText(title);
        await expect(host.locator('time')).toHaveAttribute('datetime', stamp);
        await host.getByRole('button').press('Escape');
      }
    });
  }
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

test('R-SYNC-UI-02 | an unreadable article category keeps the status unknown even when remaining counts match', async ({ page }) => {
  const stamp = '2026-12-02T05:53:00.000Z';
  await mockCatalog(page, {
    'medium-software.json': 'network-error',
    'meta.json': { lastUpdated: stamp, lastAttempt: { status: 'success', completedAt: stamp }, counts: { total: 4 } }
  });
  await page.goto('/#blog');
  const host = page.locator('#blog-updated');
  await expect(host.locator('.sync-badge-status')).toHaveText('Status Unknown');
  await host.getByRole('button').click();
  await expect(host.locator('.sync-card-title')).toHaveText('Systems EN');
  await expect(host.locator('.sync-card-clock')).toHaveText('2 Dec 2026, 08:53');
});

test('R-SYNC-UI-06 | the timer stays English across browser and article filter changes without fetching a catalog', async ({ page }) => {
  const stamp = '2026-12-02T05:53:00.000Z';
  await page.clock.install({ time: new Date('2026-12-02T06:53:00Z') });
  await mockCatalog(page, { 'meta.json': { lastUpdated: stamp, counts: { total: 6 }, lastAttempt: { status: 'success', completedAt: stamp } } });
  await page.goto('/#blog');
  const host = page.locator('#blog-updated');
  await expect(host.locator('time')).toHaveText('1 hour ago');
  await expect(page.locator('#proj-updated .sync-badge-status')).toHaveText('Status Unknown');
  const dataRequests = [];
  page.on('request', r => { if (new URL(r.url()).pathname.includes('/data/')) dataRequests.push(r.url()); });
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'language', { configurable: true, value: 'tr-TR' });
    window.dispatchEvent(new Event('languagechange'));
  });
  await expect(host.locator('time')).toHaveText('1 hour ago');
  await page.clock.fastForward('01:00:00');
  await expect(host.locator('time')).toHaveText('2 hours ago');
  await page.locator('#blog-lang-toggle [data-lang-filter="en"]').click();
  await expect(host.locator('time')).toHaveText('2 hours ago');
  await expect(page.locator('#proj-updated .sync-card')).toHaveAttribute('lang', 'en');
  expect(dataRequests).toEqual([]);
});

test('R-SYNC-UI-04 | the failure label with the Turkish article filter fits at 320 pixels with double-sized text', async ({ page }) => {
  const stamp = '2026-12-02T05:53:00.000Z';
  await page.setViewportSize({ width: 320, height: 800 });
  await mockCatalog(page, { 'meta.json': { lastUpdated: stamp, counts: { total: 6 }, lastAttempt: { status: 'failure', completedAt: stamp } } });
  await page.goto('/#blog');
  await page.locator('#blog-lang-toggle [data-lang-filter="tr"]').click();
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const host = page.locator('#blog-updated');
  await expect(host.locator('.sync-badge-status')).toHaveText('Sync Failed');
  const button = host.getByRole('button');
  await button.focus();
  await expect(host.locator('.sync-card-result')).toBeInViewport({ ratio: 1 });
  expect(await button.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test('R-SYNC-UI-02 | a missing repository record leaves the available repository visible with unknown status', async ({ page }) => {
  const stamp = '2026-12-02T05:53:00.000Z';
  await mockCatalog(page, {
    'github-meta.json': { lastUpdated: stamp, lastAttempt: { status: 'success', completedAt: stamp }, counts: { total: 2 } },
    'github-repos.json': [null, { ...repo('Example-API'), updatedAt: stamp }]
  });
  await page.goto('/#projects');
  const host = page.locator('#proj-updated');
  await expect(host.locator('.sync-badge-status')).toHaveText('Status Unknown');
  await host.getByRole('button').click();
  await expect(host.locator('.sync-card-title')).toHaveText('Example-API');
});

const badgeAges = [
  [0, 'Just now'], [5, '5 minutes ago'], [1200, '20 hours ago'], [1440, '1 day ago'], [43200, '3 Nov 2026']
];

function measureBadgeAges(host, { ages, source }) {
  function measureBadge() {
    const trigger = host.querySelector('button');
    const bounds = trigger.getBoundingClientRect();
    function content(part) {
      const element = trigger.querySelector('.sync-badge-' + part);
      if (element.tagName === 'I') return element.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    }
    const [icon, source, status, chevron, time] = ['icon', 'source', 'status', 'chevron', 'time'].map(content);
    const clock = trigger.querySelector('time');
    const gap = clock.getBoundingClientRect().top - trigger.querySelector('.sync-badge-status').getBoundingClientRect().bottom;
    const middle = rect => (rect.top + rect.bottom) / 2;
    return {
      text: clock.textContent,
      gaps: [source.left - icon.right, status.left - source.right, chevron.left - status.right],
      centerError: Math.abs(time.left + time.right - bounds.left - bounds.right) / 2,
      rowGap: gap,
      firstRowAligned: [icon, source, chevron].every(rect => Math.abs(middle(rect) - middle(status)) <= 1),
      inlineTime: Math.abs(middle(time) - middle(status)) <= 1 && time.left > status.right && time.right < chevron.left,
      separator: parseFloat(getComputedStyle(clock).borderInlineStartWidth),
      fits: [icon, source, status, chevron, time].every(rect =>
        rect.left >= bounds.left && rect.right <= bounds.right && rect.top >= bounds.top && rect.bottom <= bounds.bottom),
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  }
  return ages.map(([minutes]) => {
    const stamp = new Date(Date.now() - minutes * 60000).toISOString();
    window.renderSyncBadge(host.id, source, stamp, [], {
      lastUpdated: stamp, counts: { total: 0 }, lastAttempt: { completedAt: stamp, status: 'success' }
    });
    return measureBadge();
  });
}

test('R-SYNC-UI-07 | both badges keep compact spacing independent of the rendered age', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-03T12:00:00Z'));
  for (const [route, id, source] of [['projects', 'proj-updated', 'GitHub'], ['blog', 'blog-updated', 'Medium']]) {
    await page.goto('/#' + route);
    const host = page.locator('#' + id);
    await expect(host.getByRole('button')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 335, 336, 337, 360, 375, 390, 414, 479, 480, 481, 767, 768, 769, 991, 992, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const layouts = await host.evaluate(measureBadgeAges, { ages: badgeAges, source });
      for (const [index, layout] of layouts.entries()) {
        const text = badgeAges[index][1];
        expect(layout.text).toBe(text);
        const sample = source + ' · ' + text + ' · ' + width + 'px';
        expect(layout.fits && layout.firstRowAligned, sample).toBe(true);
        expect(layout.pageOverflow, sample).toBeLessThanOrEqual(1);
        if (width <= 480) {
          for (const gap of layout.gaps) {
            expect(gap, sample).toBeGreaterThanOrEqual(4);
            expect(gap, sample).toBeLessThanOrEqual(6);
          }
          expect(layout.rowGap, sample).toBeGreaterThanOrEqual(3);
          expect(layout.rowGap, sample).toBeLessThanOrEqual(4);
          expect(layout.centerError, sample).toBeLessThanOrEqual(1);
          expect(layout.separator, sample).toBe(0);
        } else {
          expect(layout.inlineTime, sample).toBe(true);
          expect(layout.separator, sample).toBe(1);
        }
      }
    }
    // The toolbar can also be narrow inside an otherwise wide page.
    await host.evaluate(element => { element.parentElement.style.inlineSize = '320px'; });
    const [narrow] = await host.evaluate(measureBadgeAges, { ages: [[5]], source });
    expect(narrow.rowGap).toBeGreaterThanOrEqual(3);
  }
});
