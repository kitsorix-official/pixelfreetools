import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const TOPIC_MAP_PATH = path.resolve('src/data/topic-map.json');

const FORBIDDEN_BRAND_PATTERNS = [
  /\bunity\b/i,
  /\bgodot\b/i,
  /\bunreal\b/i,
  /\bgamemaker\b/i,
  /\bmonogame\b/i,
  /\bdefold\b/i,
  /\bphaser\b/i,
  /\blove2d\b/i,
  /\brpg\s*maker\b/i,
  /\bpico-?8\b/i,
  /\btic-?80\b/i,
  /\baseprite\b/i,
  /\bphotoshop\b/i,
  /\bgimp\b/i,
  /\bkrita\b/i,
  /\bpixelorama\b/i,
  /\bprocreate\b/i,
  /\bfigma\b/i,
  /\bcanva\b/i,
  /\badobe\b/i,
  /\bnintendo\b/i,
  /\bgame\s*boy\b/i,
  /\bsnes\b/i,
  /\bnes\b/i,
  /\bsega\b/i,
  /\bplaystation\b/i,
  /\bxbox\b/i,
  /\bsteam\b/i,
  /\bdiscord\b/i,
  /\btwitter\b/i,
  /\binstagram\b/i,
  /\bbluesky\b/i,
  /\btiktok\b/i,
  /\byoutube\b/i,
  /\btwitch\b/i,
  /\bgithub\b/i,
  /\bcloudflare\b/i,
  /\bgoogle\b/i,
  /\badsense\b/i,
  /\bmediavine\b/i,
  /\bezoic\b/i,
  /\bmario\b/i,
  /\bzelda\b/i,
  /\bsonic\b/i,
  /\bpokemon\b/i,
  /\bpikachu\b/i,
  /\bceleste\b/i,
  /\bminecraft\b/i,
  /\bstardew\b/i,
  /\bundertale\b/i,
  /\bwaifu2x\b/i,
  /\blospec\b/i,
];

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function stripTagsAndScripts(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMatch(regex, str) {
  const m = str.match(regex);
  return m ? m[1].trim() : '';
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('ERROR: dist/ directory not found. Run npm run build first.');
    process.exit(1);
  }

  const topicMap = JSON.parse(fs.readFileSync(TOPIC_MAP_PATH, 'utf8'));
  const allFiles = walkFiles(DIST_DIR);
  const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
  const textAssets = allFiles.filter(
    (f) => f.endsWith('.html') || f.endsWith('robots.txt') || f.endsWith('llms.txt')
  );

  const errors = [];
  const seenTitles = new Map();
  const seenH1s = new Map();
  const seenCanonicals = new Map();
  const validRoutes = new Set();

  // Build valid route set
  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    if (rel === 'index.html') {
      validRoutes.add('/');
    } else if (rel.endsWith('/index.html')) {
      validRoutes.add('/' + rel.slice(0, -'index.html'.length));
    } else {
      validRoutes.add('/' + rel);
    }
  }

  // 1. Check forbidden brand/trademark terms across all HTML, robots.txt, llms.txt
  for (const file of textAssets) {
    const raw = fs.readFileSync(file, 'utf8');
    // For HTML, inspect both full HTML (titles, meta, alt, JSON-LD) and body text
    for (const pattern of FORBIDDEN_BRAND_PATTERNS) {
      const match = raw.match(pattern);
      if (match) {
        errors.push(
          `[FORBIDDEN TERM] ${path.relative(DIST_DIR, file)} matched "${match[0]}" (${pattern})`
        );
      }
    }
  }

  // 2. Check uniqueness, non-cannibalization, thin content, and internal links
  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    const route =
      rel === 'index.html'
        ? '/'
        : rel.endsWith('/index.html')
          ? '/' + rel.slice(0, -'index.html'.length)
          : '/' + rel;

    const html = fs.readFileSync(file, 'utf8');

    const title = extractMatch(/<title>([\s\S]*?)<\/title>/i, html);
    const h1 = extractMatch(/<h1[^>]*>([\s\S]*?)<\/h1>/i, html).replace(/<[^>]+>/g, '').trim();
    const canonical = extractMatch(/<link\s+rel="canonical"\s+href="([^"]+)"/i, html);

    if (!title) errors.push(`[MISSING TITLE] ${route}`);
    if (!h1) errors.push(`[MISSING H1] ${route}`);
    if (!canonical) errors.push(`[MISSING CANONICAL] ${route}`);

    if (seenTitles.has(title)) {
      errors.push(`[DUPLICATE TITLE] "${title}" on ${route} and ${seenTitles.get(title)}`);
    } else {
      seenTitles.set(title, route);
    }

    if (seenH1s.has(h1)) {
      errors.push(`[DUPLICATE H1] "${h1}" on ${route} and ${seenH1s.get(h1)}`);
    } else {
      seenH1s.set(h1, route);
    }

    if (seenCanonicals.has(canonical)) {
      errors.push(
        `[DUPLICATE CANONICAL] "${canonical}" on ${route} and ${seenCanonicals.get(canonical)}`
      );
    } else {
      seenCanonicals.set(canonical, route);
    }

    // Cannibalization check: only '/' may target 'pixel art scaler' in <title> or <h1>
    if (route !== '/' && route !== '/404.html') {
      if (title.toLowerCase().includes('pixel art scaler')) {
        errors.push(`[CANNIBALIZATION TITLE] ${route} title includes "pixel art scaler": ${title}`);
      }
      if (h1.toLowerCase().includes('pixel art scaler')) {
        errors.push(`[CANNIBALIZATION H1] ${route} H1 includes "pixel art scaler": ${h1}`);
      }
    }

    // Thin content check (exclude 404.html)
    if (route !== '/404.html') {
      const mainBlock = extractMatch(/<main[^>]*>([\s\S]*?)<\/main>/i, html) || html;
      const text = stripTagsAndScripts(mainBlock);
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      if (wordCount < 220) {
        errors.push(`[THIN PAGE] ${route} has only ${wordCount} words in <main> (minimum 220)`);
      }
    }

    // Internal link check
    const hrefRegex = /href="(\/[^"#?]*)(?:[?#][^"]*)?"/g;
    let m;
    while ((m = hrefRegex.exec(html)) !== null) {
      const target = m[1];
      if (
        target.startsWith('/_astro/') ||
        target === '/favicon.svg' ||
        target === '/sitemap-index.xml' ||
        target === '/llms.txt' ||
        target === '/robots.txt'
      ) {
        continue;
      }
      if (!validRoutes.has(target)) {
        errors.push(`[BROKEN LINK] ${route} links to missing route "${target}"`);
      }
    }
  }

  // 3. Verify topic-map.json completeness
  const expectedCount = topicMap.hubs.length + topicMap.spokes.length;
  const non404Count = [...validRoutes].filter((r) => r !== '/404.html').length;
  if (non404Count < expectedCount) {
    errors.push(
      `[ROUTE COUNT] Expected at least ${expectedCount} routes from topic-map.json, found ${non404Count}`
    );
  }

  // Verify unique primaryKeyword in topic-map.json
  const kwSet = new Set();
  for (const entry of [...topicMap.hubs, ...topicMap.spokes]) {
    const kw = entry.primaryKeyword.toLowerCase();
    if (kwSet.has(kw)) {
      errors.push(`[DUPLICATE TOPIC-MAP KEYWORD] "${entry.primaryKeyword}"`);
    }
    kwSet.add(kw);
  }

  if (errors.length > 0) {
    console.error(`\nAUDIT FAILED with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(' - ' + err);
    }
    process.exit(1);
  }

  console.log(`\nAUDIT PASSED!`);
  console.log(` - HTML routes checked: ${htmlFiles.length} (${non404Count} indexable pages)`);
  console.log(` - Unique titles/H1s/canonicals: ${seenTitles.size}`);
  console.log(` - Unique primary keywords in topic-map.json: ${kwSet.size}`);
  console.log(` - Forbidden brand terms: 0`);
  console.log(` - Thin pages (< 220 words): 0`);
  console.log(` - Broken internal links: 0`);
}

main();
