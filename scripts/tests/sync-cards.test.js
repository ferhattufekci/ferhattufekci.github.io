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
  assert.equal(badge.querySelector('.sr-only').textContent, 'Türkçe yazı');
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
    assert.equal(card.querySelector('.sync-card-sync').textContent, 'Project list last updated · 14:00');
  }
});

test('R-SYNC-UI-01: a published snapshot identifies its provider but cannot confirm the latest attempt', () => {
  for (const source of ['Medium', 'GitHub']) {
    const card = cardFor(source, []);
    const button = card.previousElementSibling;
    assert.equal(button.querySelector('.sync-badge-status').textContent, 'Unknown');
    assert.equal(button.querySelector('.fa-question-circle').getAttribute('aria-hidden'), 'true');
    assert.equal(button.querySelector('.sync-badge-source').textContent, source);
    assert.equal(button.getAttribute('aria-controls'), card.id);
    assert.equal(card.querySelector('.sync-card-result').textContent, 'The result of the last update is unknown.');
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
    assert.equal(card.querySelector('.sync-card-result').textContent, 'The result of the last update is unknown.');
    assert.equal(card.querySelector('.sync-card-clock').textContent, 'Date unavailable');
    assert.equal(card.previousElementSibling.querySelector('.sync-badge-purpose').textContent, 'sync information');
    assert.equal(card.textContent, initial);
  }
});

test('GitHub shows the published outcome and rejects incomplete or inconsistent success records', () => {
  const updated = '2026-11-30T15:31:11.066Z';
  const later = '2026-11-30T16:00:00.000Z';
  for (const [status, completedAt, total, expected, icon] of [
    ['success', updated, 1, 'Synced', 'fa-check-circle'],
    ['failure', later, 1, 'Sync failed', 'fa-times-circle'],
    ['success', later, 1, 'Unknown', 'fa-question-circle'],
    ['success', updated, 0, 'Unknown', 'fa-question-circle'],
    ['success', 'invalid', 1, 'Unknown', 'fa-question-circle'],
    ['failure', '2025-11-30T16:00:00Z', 1, 'Unknown', 'fa-question-circle'],
    ['pending', updated, 1, 'Unknown', 'fa-question-circle']
  ]) {
    const meta = { lastUpdated: updated, counts: { total }, lastAttempt: { status, completedAt } };
    const card = cardFor('GitHub', [{ name: 'example' }], meta);
    assert.equal(card.previousElementSibling.querySelector('.sync-badge-status').textContent, expected);
    assert.ok(card.previousElementSibling.querySelector('.' + icon));
  }
});
