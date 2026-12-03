import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname }           from 'path';
import { fileURLToPath }           from 'url';
import { safeUrl }                 from './lib/safe-url.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT      = join(__dirname, '..');
const DATA_DIR  = join(ROOT, 'data');
const USERNAME  = 'ferhattufekci';
const TOKEN     = process.env.GITHUB_TOKEN || '';

const HEADERS = {
  'User-Agent': 'portfolio-fetcher/1.0',
  'Accept':     'application/vnd.github+json',
  ...(TOKEN ? { 'Authorization': `Bearer ${TOKEN}` } : {})
};

const EXCLUDE = new Set([
  'ferhattufekci',           // Exclude the profile README repository from project cards.
]);

const CAT_RULES = [
  { cat: 'test',     kws: ['test','testing','qa','automation','selenium','cypress','playwright','junit','bdd','tdd','istqb',
                           'postman','api-test','rest-test','mock','stub','karate','restassured','appium','jmeter',
                           'performance-test','load-test','regression','manual-test','test-case','guide','complete-guide'] },
  { cat: 'software', kws: ['spring','java','javascript','typescript','react','backend','frontend','api','microservice',
                           'fullstack','full-stack','node','python','docker','kubernetes','sql','devops',
                           'webapp','web-app','oop','oofp','object-oriented','functional','kotlin','swift',
                           'angular','vue','nextjs','nestjs','express','flask','django','rest','graphql',
                           'crud','mvc','clean-architecture','design-pattern','data-structure','algorithm',
                           'machine-learning','data-science','jupyter','pandas','numpy','matplotlib'] },
  { cat: 'systems',  kws: ['requirements','business-analysis','ba','systems-engineering','incose','babok',
                           'use-case','uml','bpmn','sla','slo','sli','digital-twin','defense','savunma',
                           'gereksinim','stakeholder','product-owner','user-story','modelling','traceability'] }
];

function detectCat(name, description, topics) {
  const nameWords = name.replace(/[-_]/g, ' ');
  const hay = [nameWords, name, description || '', ...topics].join(' ').toLowerCase();
  const scores = { test: 0, software: 0, systems: 0 };
  for (const r of CAT_RULES)
    for (const kw of r.kws)
      if (hay.includes(kw)) scores[r.cat]++;
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : 'software';  
}

function isTR(text) {
  return /[ğüşıöçĞÜŞİÖÇ]/.test(text || '');
}

async function fetchJSON(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  return res.json();
}

async function fetchGraphQL(query) {
  const res = await fetch('https://api.github.com/graphql', {
    method:  'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body:    JSON.stringify({ query }),
    signal:  AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const data = await res.json();
  const nodes = data?.data?.user?.pinnedItems?.nodes;
  if (data?.errors?.length || !Array.isArray(nodes) ||
      nodes.some(node => typeof node?.name !== 'string' || !node.name)) {
    throw new Error('Invalid pinned repositories response');
  }
  return data;
}

async function fetchPinnedNames() {
  if (!TOKEN) {
    console.log('⚠️  GITHUB_TOKEN yok — pinned repolar tespit edilemez, hepsi normal gösterilir.');
    return new Set();
  }
  const data = await fetchGraphQL(`{
    user(login: "${USERNAME}") {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes { ... on Repository { name } }
      }
    }
  }`);
  const names = data.data.user.pinnedItems.nodes.map(n => n.name);
  console.log(`📌 Pinned: ${names.join(', ') || '(yok)'}`);
  return new Set(names);
}

async function fetchAllRepos() {
  const repos = [];
  let page = 1;
  while (true) {
    const batch = await fetchJSON(
      `https://api.github.com/users/${USERNAME}/repos?type=public&per_page=100&page=${page}`
    );
    if (!Array.isArray(batch)) throw new Error('Invalid repositories response');
    if (!batch.length) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return repos;
}

const LANG_COLORS = {
  Java:       '#b07219',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python:     '#3572A5',
  HTML:       '#e34c26',
  CSS:        '#563d7c',
  Shell:      '#89e051',
  Go:         '#00ADD8',
  Kotlin:     '#A97BFF',
  Swift:      '#F05138',
  'C#':       '#178600',
  'C++':      '#f34b7d',
  Ruby:       '#701516',
  PHP:        '#4F5D95',
  Rust:       '#dea584',
  Dart:       '#00B4AB',
};

async function fetchLanguages(repoName) {
  const data = await fetchJSON(
    `https://api.github.com/repos/${USERNAME}/${repoName}/languages`
  );
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.values(data).some(bytes => !Number.isFinite(bytes) || bytes < 0)) {
    throw new Error(`Invalid languages response for ${repoName}`);
  }
  const total = Object.values(data).reduce((s, v) => s + v, 0);
  if (total === 0) return [];
  return Object.entries(data)
    .sort((a, b) => b[1] - a[1])
    .map(([lang, bytes]) => ({
      name:    lang,
      color:   LANG_COLORS[lang] || '#8b949e',
      percent: Math.round((bytes / total) * 100),
    }));
}

async function fetchStarred() {
  const repos = [];
  let page = 1;
  while (true) {
    const batch = await fetchJSON(
      `https://api.github.com/users/${USERNAME}/starred?per_page=100&page=${page}`
    );
    if (!Array.isArray(batch)) throw new Error('Invalid starred repositories response');
    if (!batch.length) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  // html_url reaches the page as an href; a repository whose URL is not http(s) is dropped.
  return repos.filter(r => safeUrl(r.html_url)).map(r => ({
    name:        r.name,
    owner:       r.owner.login,
    description: r.description || '',
    url:         safeUrl(r.html_url),
    homepage:    safeUrl(r.homepage),
    language:    r.language || null,
    langColor:   LANG_COLORS[r.language] || '#8b949e',
    stars:       r.stargazers_count ?? 0,
    topics:      r.topics || [],
  }));
}

async function run() {
  mkdirSync(DATA_DIR, { recursive: true });

  console.log(`\n📡 GitHub repoları çekiliyor: @${USERNAME}`);
  const [allRepos, pinnedNames] = await Promise.all([fetchAllRepos(), fetchPinnedNames()]);
  if (!allRepos.length) throw new Error('GitHub returned no repositories; existing data left unchanged.');

  const out = [];

  for (const r of allRepos) {
    if (EXCLUDE.has(r.name))   continue;
    if (r.archived)            continue;  
    if (!safeUrl(r.html_url))  continue;  // rendered as an href: http(s) only

    const topics  = r.topics || [];
    const cat     = detectCat(r.name, r.description, topics);
    const lang    = isTR(r.description) ? 'tr' : 'en';
    const pinned  = pinnedNames.has(r.name);
    const languages = await fetchLanguages(r.name);

    const item = {
      name:        r.name,
      description: r.description || '',
      url:         safeUrl(r.html_url),
      homepage:    safeUrl(r.homepage),
      language:    r.language || null,
      langColor:   LANG_COLORS[r.language] || '#8b949e',
      languages,
      stars:       r.stargazers_count ?? 0,
      forks:       r.forks_count,
      fork:        r.fork,
      topics,
      pinned,
      category:    cat,
      lang,
      updatedAt:   r.pushed_at,
    };

    console.log(`  ${pinned ? '📌' : '  '} [${cat}][${lang}] ${r.name} (${r.language || '?'}, ⭐${item.stars})`);
    out.push(item);
  }

  out.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.stars - a.stars;
  });

  console.log('\n⭐ Starred repolar çekiliyor...');
  const starred = await fetchStarred();
  starred.sort((a, b) => b.stars - a.stars);

  const completedAt = new Date().toISOString();
  const meta = {
    lastUpdated: completedAt,
    // Without a token the pinned-repository query is skipped.
    ...(TOKEN && { lastAttempt: { status: 'success', completedAt } }),
    counts: {
      total:   out.length,
      pinned:  out.filter(r => r.pinned).length,
      systems: out.filter(r => r.category === 'systems').length,
      test:    out.filter(r => r.category === 'test').length,
      software:out.filter(r => r.category === 'software').length,
    }
  };

  // Complete every upstream request before replacing any published snapshot.
  writeFileSync(join(DATA_DIR, 'github-repos.json'), JSON.stringify(out, null, 2), 'utf-8');
  writeFileSync(join(DATA_DIR, 'github-starred.json'), JSON.stringify(starred, null, 2), 'utf-8');
  writeFileSync(join(DATA_DIR, 'github-meta.json'), JSON.stringify(meta, null, 2), 'utf-8');
  console.log(`💾 github-starred.json: ${starred.length} repo`);
  console.log('\n✅ Tamamlandı:', meta.counts);
}

run().catch(err => { console.error('Fatal:', err); process.exit(1); });
