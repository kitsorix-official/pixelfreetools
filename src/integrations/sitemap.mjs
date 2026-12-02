import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const XML_ESCAPES = {
  '<': '&lt;',
  '>': '&gt;',
  '&': '&amp;',
  "'": '&apos;',
  '"': '&quot;',
};

const escapeXml = (value) => value.replace(/[<>&'"]/g, (char) => XML_ESCAPES[char]);

/**
 * Emits a single `sitemap.xml` containing every page produced by the build.
 * New pages (including content-collection routes) are picked up automatically
 * on the next `astro build`.
 */
export default function singleSitemap() {
  let site;

  return {
    name: 'pixelfreetools:single-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
      'astro:build:done': async ({ dir, pages, logger }) => {
        if (!site) {
          logger.warn(
            'The single-sitemap integration requires the `site` option in astro.config. Skipping.'
          );
          return;
        }

        const base = new URL(site);
        const pathnames = new Set();

        for (const page of pages) {
          if (page.pathname == null) continue;

          // The root page is reported with an empty pathname.
          let pathname = page.pathname || '/';
          pathname = pathname.startsWith('/') ? pathname : `/${pathname}`;

          // Status pages are not indexable and must not appear in the sitemap.
          if (/^\/404(?:\.html|\/)?$/.test(pathname)) continue;

          // Match the site's directory-style URLs while leaving file-style paths alone.
          if (pathname !== '/' && !pathname.endsWith('/') && !/\.[^/]+$/.test(pathname)) {
            pathname = `${pathname}/`;
          }

          pathnames.add(pathname);
        }

        const urls = [...pathnames].sort().map((pathname) => new URL(pathname, base).href);
        const entries = urls
          .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
          .join('\n');

        const sitemap = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          entries,
          '</urlset>',
          '',
        ].join('\n');

        const output = fileURLToPath(new URL('sitemap.xml', dir));
        await writeFile(output, sitemap, 'utf8');

        logger.info(
          `\`sitemap.xml\` created with ${urls.length} URLs at \`${path.relative(process.cwd(), output)}\``
        );
      },
    },
  };
}
