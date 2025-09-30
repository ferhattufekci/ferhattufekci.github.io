import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { browser, load } from './helpers/browser-dom.js';

const source = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const template = source.match(/<template id="sync-badge-template">([\s\S]*?)<\/template>/)[1];

function cardFor(platform, records, metadata) {
  const { win, window, document } = browser(template);
  load('sync-cards.js', { window: win, document, navigator: { language: 'en-US' }, URL, Image: window.Image });
  const card = document.querySelector('.sync-card');
  win.PortfolioSyncCards.populate(card, 'badge', platform, '14:00', records, metadata);
  return card;
}

test('Medium compares feed and snapshot dates, keeps the title as text and drops a broken cover independently', () => {
  const url = 'https://medium.com/@ferhattufekci/new';
  const cover = 'https://cdn-images-1.medium.com/cover.png';
  const card = cardFor('Medium', [
    { title: 'Older', lang: 'en', date: '2025-01-01', url },
    { title: 'SLI < SLO', lang: 'tr', pubDate: 'Fri, 13 Feb 2026 20:01:58 GMT', link: url, thumbnail: cover },
    { title: 'Unusable link', date: '2027-01-01', url: 'about:blank' },
    { title: 'Unusable date', date: 'unknown', url },
  ]);
  assert.equal(card.querySelector('.sync-card-latest').hidden, false);
  assert.equal(card.querySelector('.sync-card-title').textContent, 'SLI < SLO');
  const entry = card.querySelector('.sync-card-entry');
  assert.equal(entry.href, url);
  assert.equal(entry.getAttribute('lang'), 'tr');
  assert.equal(entry.getAttribute('hreflang'), 'tr');
  const badge = card.querySelector('.sync-card-language');
  assert.equal(badge.querySelector('[aria-hidden="true"]').textContent, 'TR');
  assert.equal(badge.querySelector('.sr-only').textContent, 'Turkish article');
  const image = entry.querySelector('img');
  assert.equal(image.src, cover);
  image.dispatchEvent(new image.ownerDocument.defaultView.Event('error'));
  assert.equal(entry.querySelector('img'), null);
  assert.equal(entry.href, url);
});

test('GitHub uses the push time before the update time and accepts the normalized push timestamp', () => {
  const url = 'https://github.com/ferhattufekci/';
  const card = cardFor('GitHub', [
    { name: 'older', html_url: url + 'older', pushed_at: '2025-01-01', updated_at: '2027-01-01' },
    { name: 'normalized', url: url + 'normalized', updatedAt: '2025-12-01' },
    { name: 'newest', html_url: url + 'newest', updated_at: '2026-01-01' },
  ]);
  assert.equal(card.querySelector('.sync-card-title').textContent, 'newest');
  assert.equal(card.querySelector('.sync-card-language').hidden, true);
  assert.equal(card.querySelector('.sync-card-entry').href, url + 'newest');
});

test('missing or incomplete records leave just the profile header and sync time visible', () => {
  for (const records of [undefined, [], [null, { name: 'Undated', url: 'https://github.com/example' }]]) {
    const card = cardFor('GitHub', records);
    assert.equal(card.querySelector('.sync-card-latest').hidden, true);
    assert.equal(card.querySelector('.sync-card-profile').href, 'https://github.com/ferhattufekci');
    assert.equal(card.querySelector('.sync-card-sync').textContent, 'Last Updated: 14:00');
  }
});

test('R-SYNC-UI-01: a published snapshot identifies its provider but cannot confirm the latest attempt', () => {
  for (const source of ['Medium', 'GitHub']) {
    const card = cardFor(source, []);
    const button = card.previousElementSibling;
    assert.equal(button.querySelector('.sync-badge-status').textContent, 'Status Unknown');
    assert.equal(button.querySelector('.fa-question-circle').getAttribute('aria-hidden'), 'true');
    assert.equal(button.querySelector('.sync-badge-source').textContent, source);
    assert.equal(button.getAttribute('aria-controls'), card.id);
    assert.equal(card.querySelector('.sync-card-result').textContent, '');
    assert.ok(button.querySelector('.sync-badge-chevron'));
  }
});

test('R-SYNC-UI-06: GitHub details loaded after a Turkish Blog selection are entirely English', () => {
  const { win, window, document } = browser(template);
  load('sync-cards.js', { window: win, document, navigator: { language: 'tr-TR' }, URL, Image: window.Image });
  const card = document.querySelector('.sync-card');
  win.PortfolioSyncCards.setBlogLanguage('tr');
  win.PortfolioSyncCards.populate(card, 'badge', 'GitHub', '', []);
  const initial = card.textContent;
  for (const filter of ['all', 'en', 'tr']) {
    win.PortfolioSyncCards.setBlogLanguage(filter);
    assert.equal(card.lang, 'en');
    assert.equal(card.querySelector('.sync-card-result').textContent, '');
    assert.equal(card.querySelector('.sync-card-clock').textContent, 'Date Unavailable');
    assert.equal(card.previousElementSibling.querySelector('.sync-badge-purpose').textContent, 'Sync Details');
    assert.equal(card.textContent, initial);
  }
});

test('GitHub shows the published outcome and rejects incomplete or inconsistent success records', () => {
  const updated = '2026-11-30T15:31:11.066Z';
  const later = '2026-11-30T16:00:00.000Z';
  for (const [status, completedAt, total, expected, icon] of [
    ['success', updated, 1, 'Synced', 'fa-check-circle'],
    ['failure', later, 1, 'Sync Failed', 'fa-times-circle'],
    ['success', later, 1, 'Status Unknown', 'fa-question-circle'],
    ['success', updated, 0, 'Status Unknown', 'fa-question-circle'],
    ['success', 'invalid', 1, 'Status Unknown', 'fa-question-circle'],
    ['failure', '2025-11-30T16:00:00Z', 1, 'Status Unknown', 'fa-question-circle'],
    ['pending', updated, 1, 'Status Unknown', 'fa-question-circle']
  ]) {
    const meta = { lastUpdated: updated, counts: { total }, lastAttempt: { status, completedAt } };
    const card = cardFor('GitHub', [{ name: 'example', url: 'https://github.com/fixture/example' }], meta);
    assert.equal(card.previousElementSibling.querySelector('.sync-badge-status').textContent, expected);
    assert.ok(card.previousElementSibling.querySelector('.' + icon));
  }
});

test('R-SYNC-UI-01: both catalogs distinguish an unreadable snapshot, saved content and an empty failed attempt', () => {
  const lastUpdated = '2025-02-01T00:00:00Z';
  for (const source of ['Medium', 'GitHub']) {
    const record = { title: 'Original iOS & CI/CD', name: 'example-API', url: 'https://example.org/item' };
    const meta = (status, total, completedAt = lastUpdated) => ({ lastUpdated, counts: { total }, lastAttempt: { status, completedAt } });
    for (const [records, metadata, state, message] of [
      [[record], meta('success', 1), 'success', ''],
      [[record], meta('success', 1, '2025-03-01T00:00:00Z'), source === 'Medium' ? 'success' : 'unknown', ''],
      [[record], meta('failure', 1), 'failure', 'Showing previously saved content.'],
      [[], meta('failure', 0), 'failure', 'Content could not be retrieved.'],
      [null, meta('success', 1), 'unknown', ''],
      [null, meta('failure', 1), 'unknown', ''],
      [[null], meta('success', 1), 'unknown', ''],
      [[record], meta('failure', 2), 'unknown', ''],
      [[record], meta('success', '1'), 'unknown', ''],
      [[record], meta('success', 1, '2025-02-31T00:00:00Z'), 'unknown', ''],
      [[record], meta('pending', 1), 'unknown', ''],
    ]) {
      const card = cardFor(source, records, metadata);
      const result = card.querySelector('.sync-card-result');
      assert.equal(card.dataset.status, state);
      assert.equal(result.textContent, message);
      assert.equal(result.hidden, !message);
    }
  }
});

test('R-SYNC-UI-06: the latest article honors a filter selected before the snapshot arrives', () => {
  for (const language of ['tr', 'en']) {
    const { win, window, document } = browser(template);
    load('sync-cards.js', { window: win, document, navigator: { language: 'tr-TR' }, URL, Image: window.Image });
    win.PortfolioSyncCards.setBlogLanguage(language);
    const card = document.querySelector('.sync-card');
    win.PortfolioSyncCards.populate(card, 'badge', 'Medium', '', [
      { title: 'SLA', url: 'https://medium.com/@fixture/sla', date: '2026-12-02', lang: language }
    ]);
    const badge = card.querySelector('.sync-card-language');
    assert.equal(card.lang, 'en');
    assert.equal(badge.hidden, true);
    win.PortfolioSyncCards.setBlogLanguage('all');
    assert.equal(badge.hidden, false);
    assert.equal(card.querySelector('.sync-card-entry').getAttribute('hreflang'), language);
  }
});
