// A failed writer may already have replaced part of the runner's checkout.
// Publish only the failure record alongside the last committed catalog.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const catalogs = {
  github: ['github-meta.json', 'github-repos.json', 'github-starred.json'],
  medium: ['meta.json', 'medium-all.json', 'medium-systems.json', 'medium-test.json', 'medium-software.json'],
};
const source = process.argv[2];
if (!Object.hasOwn(catalogs, source)) throw new Error('Expected github or medium');
const paths = catalogs[source].map(name => 'data/' + name);
execFileSync('git', ['restore', '--source=HEAD', '--', ...paths]);
const meta = JSON.parse(readFileSync(paths[0], 'utf8'));
meta.lastAttempt = { status: 'failure', completedAt: new Date().toISOString() };
writeFileSync(paths[0], JSON.stringify(meta, null, 2));
