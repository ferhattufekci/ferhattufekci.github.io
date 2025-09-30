import { test, expect, expectSection } from './fixtures.mjs';
import { mockCatalog, repo } from './data/catalog.mjs';

async function open(page, id) {
  await page.goto('/#' + id);
  await expectSection(page, id);
  await expect(page.locator('.preloader')).toHaveCount(0);
}

function separators(page) {
  return page.locator('.pt-page-current .page-controls-panel').evaluate(panel => {
    const heading = panel.querySelector('.section-title');
    const underline = getComputedStyle(heading, '::after');
    const title = heading.getBoundingClientRect();
    const lower = panel.getBoundingClientRect();
    return {
      upper: [title.left, title.right, title.bottom, underline.width, underline.height, underline.backgroundColor],
      lower: [lower.left, lower.right, lower.bottom, getComputedStyle(panel).borderBottomWidth, getComputedStyle(panel).borderBottomColor]
    };
  });
}

function bylineGapDifference(page) {
  return page.locator('.pt-page-current .page-controls-panel').evaluate(panel => {
    const heading = panel.querySelector('.section-title').getBoundingClientRect();
    const controls = [...panel.querySelector('.section-description').children]
      .map(control => control.getBoundingClientRect()).filter(box => box.height);
    const nav = panel.querySelector('.category-filter-bar');
    const end = nav ? nav.getBoundingClientRect().top
      : panel.getBoundingClientRect().bottom - parseFloat(getComputedStyle(panel).borderBottomWidth);
    const before = Math.min(...controls.map(box => box.top)) - heading.bottom;
    const after = end - Math.max(...controls.map(box => box.bottom));
    return Math.abs(before - after);
  });
}

test('Blog, Projects, Contact and Resume share divider edges and vertical spacing after reflow', async ({ page }) => {
  // A full date matches the live compact badge and keeps its width independent of the test date.
  await page.route('**/data/meta.json', route => route.fulfill({ json: { lastUpdated: '2020-01-01T00:00:00Z' } }));
  await open(page, 'blog');
  await expect(page.locator('#blog-updated')).not.toBeEmpty();
  await page.evaluate(() => document.fonts.ready);
  // ResizeObserver delivers the shared rows after layout, including on the first visit.
  await expect.poll(() => page.locator('.page-controls-panel').evaluateAll(panels =>
    new Set(panels.map(panel => panel.getBoundingClientRect().height)).size
  )).toBe(1);
  const filters = await page.locator('#blog-lang-toggle').boundingBox();
  const badge = await page.locator('#blog-updated').boundingBox();
  if (page.viewportSize().width === 320) {
    expect(badge.y + badge.height).toBeLessThanOrEqual(filters.y);
    const categories = await page.locator('#blog-filters').boundingBox();
    const gap = categories.y - (filters.y + filters.height);
    const rowGap = await page.locator('.pt-page-current .page-controls-panel').evaluate(el => parseFloat(getComputedStyle(el).rowGap));
    expect(Math.abs(gap - rowGap)).toBeLessThanOrEqual(1);
    expect(Math.abs((filters.x + filters.width) - (badge.x + badge.width))).toBeLessThanOrEqual(1);
  } else {
    expect(Math.abs((filters.y + filters.height / 2) - (badge.y + badge.height / 2))).toBeLessThanOrEqual(1);
    expect(filters.x + filters.width).toBeLessThanOrEqual(badge.x);
    await expect.poll(() => bylineGapDifference(page)).toBeLessThanOrEqual(1);
  }
  const blog = await separators(page);
  for (const id of ['projects', 'contact', 'resume']) {
    await open(page, id);
    await expect.poll(() => separators(page)).toEqual(blog);
    await expect.poll(() => bylineGapDifference(page)).toBeLessThanOrEqual(1);
  }
  await expect(page.getByRole('button', { name: 'About M-Shaped Computer Engineer', exact: true })).toBeVisible();
  await expect(page.locator('.expertise-term')).toContainText('M-Shaped Computer Engineer');
  const list = page.getByRole('list', { name: 'Areas of expertise' });
  await expect(list.getByRole('listitem')).toHaveText(['Business Analysis', 'Software Engineering', 'Test Engineering']);
  for (const item of await list.getByRole('listitem').all()) await expect(item).toBeInViewport({ ratio: 1 });
  const mark = page.locator('.expertise-term svg');
  if (await mark.isVisible()) {
    const centerX = box => box.x + box.width / 2;
    const hat = page.locator('.expertise-software .expertise-hat');
    expect(Math.abs(centerX(await mark.boundingBox()) - centerX(await hat.boundingBox()))).toBeLessThan(1);
  }
  const strip = page.locator('.resume-expertise');
  expect(await strip.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  const nav = page.getByRole('navigation', { name: 'Resume section navigation' });
  expect((await nav.boundingBox()).y).toBeGreaterThanOrEqual(await strip.evaluate(el => el.getBoundingClientRect().bottom));
});

for (const [id, label, description] of [
  ['resume', 'About M-Shaped Computer Engineer', /Depth in three fields/],
  ['blog', /^Medium Sync Details Status Unknown .+$/, /Last Updated/],
  ['projects', /^GitHub Sync Details Status Unknown .+$/, /Last Updated/]
]) {
  test(id + ' tooltip visibly dismisses on the second activation and Escape', async ({ page }, info) => {
    if (id !== 'resume') {
      const meta = { lastUpdated: '2026-11-08T11:00:00Z' };
      await mockCatalog(page, {
        'meta.json': meta, 'github-meta.json': meta,
        'github-repos.json': [{ ...repo('recent'), updatedAt: meta.lastUpdated }]
      });
    }
    await open(page, id);
    const section = page.locator('.pt-page-current');
    const trigger = section.getByRole('button', { name: label, exact: true });
    const tip = section.locator('[data-tooltip-host] .sync-badge-tip');
    const title = section.locator(id === 'resume' ? '.expertise-term' : '.sync-badge-time');
    await title.click();
    if (id !== 'resume') {
      await expect(tip).toBeVisible();
      const surface = info.project.use.colorScheme === 'dark' ? 'rgb(21, 27, 38)' : 'rgb(255, 255, 255)';
      await expect(tip).toHaveCSS('background-color', surface);
      await expect.poll(() => tip.evaluate(el => getComputedStyle(el, '::after').borderBottomColor)).toBe(surface);
      await title.click();
    }
    await expect(tip).toBeHidden();
    await expect(trigger).toHaveAccessibleDescription(description);
    if (id === 'resume') {
      const referenceIcon = page.locator('.resume-personality-info i');
      await expect(trigger.locator('.fa-info-circle')).toHaveCSS('color', await referenceIcon.evaluate(el => getComputedStyle(el).color));
    } else {
      await expect(trigger.locator('.fa-question-circle')).toBeVisible();
      await expect(trigger.locator('.sync-badge-status')).toHaveText('Status Unknown');
      await expect(tip.locator('.sync-card-result')).toHaveText('');
      await expect(trigger.locator('.sync-badge-chevron')).toHaveCSS('transform', 'none');
    }
    const bounds = await trigger.boundingBox();
    expect(bounds.width).toBeGreaterThanOrEqual(24);
    expect(bounds.height).toBeGreaterThanOrEqual(24);
    if (id === 'resume') expect(bounds.x).toBeGreaterThanOrEqual(await title.evaluate(el => el.getBoundingClientRect().right - 1));
    await expect(trigger).toBeInViewport({ ratio: 1 });
    if (info.project.use.hasTouch) {
      await trigger.tap();
      await expect(tip).toBeVisible();
      await trigger.tap();
      await expect(tip).toBeHidden();
      await trigger.tap();
      await page.touchscreen.tap(1, 1);
      await expect(tip).toBeHidden();
    } else {
      // A dismissed card opens on a new hover after the pointer leaves the badge.
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(tip).toBeVisible();
      await tip.hover();
      await expect(tip).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
    }
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await trigger.focus();
    await expect(tip).toBeVisible();
    if (id !== 'resume') {
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(trigger.locator('.sync-badge-chevron')).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
      await page.keyboard.press('Tab');
      await expect(tip.getByRole('link', { name: '@ferhattufekci', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(tip.locator('.sync-card-entry')).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(trigger).toBeFocused();
    for (const key of ['Enter', 'Space']) {
      await trigger.press(key);
      await expect(tip).toBeVisible();
      await trigger.press(key);
      await expect(tip).toBeHidden();
    }
  });
}

test('R-RESUME-EXPERTISE-01 | the mobile role title stays above every field as text grows', async ({ page }) => {
  await open(page, 'resume');
  await page.evaluate(() => document.fonts.ready);
  const strip = page.locator('.resume-expertise');
  for (const width of [375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    for (const scale of ['100%', '160%']) {
      await page.evaluate(value => {
        document.documentElement.style.setProperty('-webkit-text-size-adjust', value);
        document.documentElement.style.setProperty('text-size-adjust', value);
      }, scale);
      const gap = await strip.evaluate(el => {
        const title = document.createRange();
        title.selectNodeContents(el.querySelector('.expertise-role'));
        const fieldTops = [...el.querySelectorAll('.expertise-first-word')].map(word => {
          const label = document.createRange();
          label.selectNodeContents(word);
          return label.getBoundingClientRect().top;
        });
        return Math.min(...fieldTops) - title.getBoundingClientRect().bottom;
      });
      expect(gap, `role-to-field clearance at ${width}px with ${scale} text`).toBeGreaterThanOrEqual(2);
    }
  }
});

test('R-RESUME-EXPERTISE-02 | the diagram follows the visible mobile navigation center and retains desktop end alignment', async ({ page }) => {
  await open(page, 'resume');
  await page.evaluate(() => document.fonts.ready);
  const panel = page.locator('[data-id="resume"] .page-controls-panel');
  for (const width of [320, 360, 375, 385, 390, 414, 480, 768, 991, 992, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await panel.evaluate(async el => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const diagram = el.querySelector('.resume-expertise');
      const nav = el.querySelector('.resume-navigation .category-filter-bar');
      const byline = el.querySelector('.resume-byline').getBoundingClientRect();
      const bounds = diagram.getBoundingClientRect();
      const viewport = nav.getBoundingClientRect();
      const fields = [...diagram.querySelectorAll('.expertise-fields > li')].map(item => {
        const text = document.createRange();
        text.selectNodeContents(item);
        return text.getBoundingClientRect();
      });
      // The grid can be centered while wrapped labels leave a visible gap on the right.
      const title = document.createRange();
      title.selectNodeContents(diagram.querySelector('.expertise-term'));
      const ink = [...fields, title.getBoundingClientRect(), diagram.querySelector('.info-tooltip-button i').getBoundingClientRect()];
      const left = Math.min(...ink.map(rect => rect.left));
      const right = Math.max(...ink.map(rect => rect.right));
      const titleBeforeScroll = title.getBoundingClientRect();
      nav.scrollLeft = nav.scrollWidth;
      const scrollOffset = nav.scrollLeft;
      const titleAfterScroll = title.getBoundingClientRect();
      nav.scrollLeft = 0;
      return {
        visibleCenterDifference: Math.abs((left + right - viewport.left - viewport.right) / 2),
        centerDifference: Math.abs((bounds.left + bounds.right - viewport.left - viewport.right) / 2),
        endDifference: Math.abs(bounds.right - byline.right),
        overlaps: fields.some((field, index) => field.left < bounds.left - 1 || field.right > bounds.right + 1 ||
          (index > 0 && fields[index - 1].right > field.left + 1 && fields[index - 1].bottom > field.top + 1)),
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        scrollable: nav.scrollWidth > nav.clientWidth + 1,
        scrollOffset, movement: Math.abs(titleBeforeScroll.x - titleAfterScroll.x)
      };
    });
    expect(width < 992 ? layout.centerDifference : layout.endDifference, `alignment at ${width}px`).toBeLessThanOrEqual(1);
    if (width < 992) expect(layout.visibleCenterDifference, `visible labels and icons at ${width}px`).toBeLessThanOrEqual(1);
    expect(layout.overlaps, `field bounds at ${width}px`).toBe(false);
    expect(layout.pageOverflow).toBeLessThanOrEqual(1);
    if (layout.scrollable) expect(layout.scrollOffset).toBeGreaterThan(0);
    expect(layout.movement).toBeLessThanOrEqual(1);
  }
});
