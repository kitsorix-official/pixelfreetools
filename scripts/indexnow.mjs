#!/usr/bin/env node
/**
 * Submits URLs to IndexNow (Bing, Yandex, Seznam, Naver, and other
 * participating search engines).
 *
 * Usage:
 *   npm run build && npm run indexnow
 *   npm run indexnow -- --dry-run
 *   npm run indexnow -- --wait
 *   npm run indexnow -- https://pixelfreetools.top/some-page/
 *
 * The IndexNow key is public by design. It is read from the single
 * `<key>.txt` file in `public/`, which is copied to the site root at build
 * time and must contain exactly the key.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://pixelfreetools.top';
const HOST = new URL(SITE).host;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITEMAP_PATH = path.join(ROOT, 'dist', 'sitemap.xml');
const MAX_URLS_PER_REQUEST = 10_000;
const WAIT_TIMEOUT_MS = 10 * 60_000;
const WAIT_INTERVAL_MS = 15_000;
const DEPLOY_GRACE_MS = 120_000;

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`Submit URLs to IndexNow.

Usage:
  node scripts/indexnow.mjs [options] [url ...]

Options:
  --dry-run   Print the request payload without sending it.
  --wait      Wait for the live sitemap to include every URL, then allow a
              short deployment grace period before submitting.
  --help      Show this message.

Without URL arguments, every URL in dist/sitemap.xml is submitted. URLs can
also be supplied through the INDEXNOW_URLS environment variable (space or
newline separated), which is useful in CI.
`);
  process.exit(0);
}

const dryRun = args.includes('--dry-run');
const waitForDeploy = args.includes('--wait');

function decodeXml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'");
}

function extractUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => decodeXml(match[1]));
}

function normalizeUrl(raw) {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(withScheme);
  url.hash = '';
  return url.toString();
}

async function readKey() {
  const entries = await readdir(PUBLIC_DIR);
  const keyFiles = entries.filter((name) => /^[a-z0-9-]{8,128}\.txt$/i.test(name));

  if (keyFiles.length === 0) {
    throw new Error('No IndexNow key file found in public/. Expected a file named <key>.txt.');
  }
  if (keyFiles.length > 1) {
    throw new Error(`Multiple candidate IndexNow key files found: ${keyFiles.join(', ')}`);
  }

  const fileName = keyFiles[0];
  const expectedKey = fileName.slice(0, -'.txt'.length);
  const key = (await readFile(path.join(PUBLIC_DIR, fileName), 'utf8')).trim();

  if (!key) throw new Error(`IndexNow key file ${fileName} is empty.`);
  if (key !== expectedKey) {
    throw new Error(`IndexNow key file ${fileName} must contain exactly "${expectedKey}".`);
  }

  return { key, keyLocation: `${SITE}/${fileName}` };
}

async function readSitemapUrls() {
  let xml;
  try {
    xml = await readFile(SITEMAP_PATH, 'utf8');
  } catch {
    throw new Error('dist/sitemap.xml not found. Run `npm run build` first.');
  }

  const urls = extractUrls(xml);
  if (urls.length === 0) throw new Error('No URLs found in dist/sitemap.xml.');
  return urls;
}

function collectRequestedUrls() {
  const fromEnv = (process.env.INDEXNOW_URLS ?? '').split(/\s+/).filter(Boolean);
  const fromArgs = args.filter((arg) => !arg.startsWith('-'));
  const requested = [...fromArgs, ...fromEnv];
  return requested.length > 0 ? requested : null;
}

function validateUrls(urls) {
  const normalized = [];

  for (const raw of urls) {
    const value = normalizeUrl(raw);
    if (!value) throw new Error(`Invalid URL: ${JSON.stringify(raw)}`);

    const url = new URL(value);
    if (url.protocol !== 'https:') throw new Error(`Only https URLs can be submitted: ${raw}`);
    if (url.host !== HOST) throw new Error(`URL must use ${HOST}: ${raw}`);

    normalized.push(url.toString());
  }

  return [...new Set(normalized)];
}

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForLiveSitemap(urls) {
  const expected = new Set(urls);
  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  process.stdout.write(`Waiting for ${urls.length} URL(s) to appear in the live sitemap`);

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${SITE}/sitemap.xml?indexnow=${Date.now()}`, {
        headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
        signal: AbortSignal.timeout(15_000),
      });

      if (response.ok) {
        const live = new Set(extractUrls(await response.text()));
        if ([...expected].every((url) => live.has(url))) {
          console.log(' — live.');
          return;
        }
      }
    } catch {
      // The deployment may still be in progress; retry until the timeout.
    }

    await sleep(WAIT_INTERVAL_MS);
    process.stdout.write('.');
  }

  throw new Error(
    `Timed out after ${Math.round(WAIT_TIMEOUT_MS / 60_000)} minutes waiting for the deployment to serve all URLs.`
  );
}

async function submit(payload) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(30_000),
  });
  const text = (await response.text()).trim();

  if (!response.ok) {
    const retryAfter = response.headers.get('Retry-After');
    throw new Error(
      `IndexNow returned HTTP ${response.status}${retryAfter ? ` (Retry-After: ${retryAfter})` : ''}${text ? `: ${text}` : ''}`
    );
  }

  console.log(`IndexNow accepted ${payload.urlList.length} URL(s) (HTTP ${response.status}).`);
}

async function main() {
  const key = await readKey();
  const requested = collectRequestedUrls();
  const urls = validateUrls(requested ?? (await readSitemapUrls()));

  if (waitForDeploy) {
    if (requested) {
      console.log('Skipping deployment wait for explicitly supplied URLs.');
    } else {
      await waitForLiveSitemap(urls);
      // The sitemap can be live before every page update finishes uploading.
      console.log('Allowing the deployment a short grace period before submitting...');
      await sleep(DEPLOY_GRACE_MS);
    }
  }

  const payload = {
    host: HOST,
    key: key.key,
    keyLocation: key.keyLocation,
    urlList: urls,
  };

  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  for (let index = 0; index < payload.urlList.length; index += MAX_URLS_PER_REQUEST) {
    await submit({
      ...payload,
      urlList: payload.urlList.slice(index, index + MAX_URLS_PER_REQUEST),
    });
  }
}

main().catch((error) => {
  console.error(`IndexNow submission failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
