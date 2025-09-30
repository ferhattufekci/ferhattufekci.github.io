import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');

test('R-UI-COPY-01: editorial labels and manifesto copy preserve grammar, brands and generated destinations', () => {
  const { document } = parseHTML(read('index.html'));
  const title = 'The Manifesto for Software Craftsmanship shapes my engineering approach.';
  const links = document.querySelectorAll('a[href="https://manifesto.softwarecraftsmanship.org/"]');
  assert.equal(links.length, 2);
  for (const link of links) assert.equal(link.title, title);
  assert.ok([...document.querySelectorAll('h3')].some(node => node.textContent === 'Why Work with Me?'));
  assert.ok([...document.querySelectorAll('.resume-tag')].some(node => node.textContent === 'GitHub Repo System'));
  const pages = JSON.parse(read('content/trust-pages.json'));
  assert.equal(pages.contact.links.find(link => link.href.includes('calendly.com')).label, 'Set Up a Job Interview');
  for (const [name, page] of Object.entries(pages)) {
    const { document: generated } = parseHTML(read(name + '/index.html'));
    for (const link of page.links) {
      assert.ok([...generated.querySelectorAll('a')].some(a => a.getAttribute('href') === link.href && a.textContent.trim() === link.label), link.label);
    }
  }
});
