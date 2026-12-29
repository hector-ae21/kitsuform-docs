/**
 * Joins the sitemaps of the languages into one that names, for every page, its
 * address in each language.
 *
 * @param {{locale: string, root: string, xml: string}[]} sitemaps The default
 *   language first; `root` is the address of the home page of the language.
 * @returns {string}
 */
export function mergeSitemaps(sitemaps) {
  const entries = sitemaps.flatMap(({ root, xml }) =>
    [...xml.matchAll(/<url>[\s\S]*?<\/url>/gu)]
      .map(([block]) => ({
        block,
        address: /<loc>([^<]*)<\/loc>/u.exec(block)[1],
      }))
      .filter(({ address }) => address.startsWith(root))
      .map((entry) => ({ ...entry, path: entry.address.slice(root.length) })));
  const blocks = entries.map(({ block, path }) => {
    const alternates = sitemaps
      .map(({ locale, root }) => `<xhtml:link rel="alternate" hreflang="${locale}" href="${root}${path}"/>`);
    return block
      .replace(/\s*<xhtml:link[^>]*>/gu, '')
      .replace(/\s*<\/url>$/u, `\n${alternates.map((link) => `        ${link}\n`).join('')}    </url>`);
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...blocks.map((block) => `    ${block}`),
    '</urlset>',
    '',
  ].join('\n');
}
