import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parseHTML } from 'linkedom';
const require = createRequire(import.meta.url);
const facts = JSON.parse(await readFile(new URL('../../tests/fixtures/adsense-states.json', import.meta.url), 'utf8'));

test('AC-01/09/10 | Provider state classification never equates processing, unknown or optimized content with no-fill', () => {
  // Processing markers and provider fill status have different meanings.
  const { classifyStatus } = require('../../js/adsense.js');
  for (const row of facts.states) assert.equal(classifyStatus(row.input), row.expected);
  for (const input of [null, undefined, 0, {}, []]) assert.equal(classifyStatus(input), 'waiting');
});

test('R-AD-02 | AC-13/15 | Declared units retain the per-page request formats and remain excluded from Markdown', async () => {
  const { document } = parseHTML(await readFile(new URL('../../index.html', import.meta.url), 'utf8'));
  for (const page of ['projects', 'blog']) {
    const slot = document.querySelector(`.ad-slot-${page}`);
    assert.ok(slot.classList.contains('js-adsense'));
    const config = require('../../js/adsense-config.js');
    assert.equal(slot.dataset.adUnit, page);
    assert.equal(slot.querySelector('ins'), null);
    const spec = config[page], unit = facts.units[page];
    assert.equal(spec.unit.client, config.publisher);
    assert.equal(config.publisher, facts.publisher);
    assert.deepEqual([spec.unit.slot, spec.unit.format, spec.unit.layout ?? null, spec.unit.layoutKey ?? null,
      spec.unit.fullWidth ?? null], [unit.slot, unit.format, unit.layout, unit.layoutKey, unit.fullWidth]);
    assert.equal(spec.minimumWidth, 250);
    assert.equal(document.querySelectorAll('script[src*="pagead/js/adsbygoogle.js"]').length, 1);
    assert.match(document.querySelector('script[src*="pagead/js/adsbygoogle.js"]').src, new RegExp(facts.publisher));

  }
  assert.equal(document.querySelector('amp-auto-ads'), null);
  assert.equal(document.querySelector('script[custom-element="amp-auto-ads"]'), null);
  const markdown = await readFile(new URL('../../index.md', import.meta.url), 'utf8');
  assert.doesNotMatch(markdown, /Advertisements|Synthetic creative|Synthetic no-fill/);
});
