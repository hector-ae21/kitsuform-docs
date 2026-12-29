import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const DIAGRAM = /^(?<drawing><div class="site-diagram[ "][^\n]*\n(?:(?!<\/div>)[^\n]*\n)*?<\/div>)[ \t]*\n(?:[ \t]*\n)*(?<link>\[[^\]\n]*\]\((?<target>[^)\s:]+\.puml)\))[ \t]*$/gmu;

const LABELS = {
  en: ['Diagram view', 'Diagram', 'UML code'],
  es: ['Vista del diagrama', 'Diagrama', 'Código UML'],
};

const option = (name, value, label, state = '') =>
  `<label><input type="radio" name="${name}" value="${value}"${state}><span>${label}</span></label>`;

/**
 * Turns every `site-diagram` block followed by a paragraph that only links to its
 * `.puml` file into a pair of radio buttons over the drawing and the code. The
 * Markdown of the repository stays as it is.
 *
 * @param {string} markdown Page with `\n` line endings.
 * @param {{directory: string, page: string, language: string}} context Directory
 *   of the page, its name for errors and the language of the labels.
 * @returns {string}
 * @throws {Error} A linked diagram source does not exist.
 */
export function switchDiagrams(markdown, { directory, page, language }) {
  const [group, drawing, code] = LABELS[language] ?? LABELS.en;
  let count = 0;
  return markdown.replace(DIAGRAM, (...match) => {
    const { drawing: picture, link, target } = match.at(-1);
    count += 1;
    const path = resolve(directory, target);
    if (!existsSync(path)) throw new Error(`${page}: diagram source not found: ${target}`);
    const source = readFileSync(path, 'utf8').replace(/^\uFEFF/u, '').replaceAll('\r\n', '\n').trimEnd();
    const longest = Math.max(2, ...[...source.matchAll(/^ {0,3}(`{3,})/gmu)].map(([, ticks]) => ticks.length));
    const fence = '`'.repeat(longest + 1);
    const name = `site-switch-${count}`;
    return [
      '<div class="site-switch" markdown>',
      `<div class="site-switch__bar" role="radiogroup" aria-label="${group}">`,
      option(name, 'drawing', drawing, ' checked'),
      option(name, 'source', code),
      '</div>',
      '<div class="site-switch__views" markdown>',
      '',
      picture,
      '',
      '<div class="site-switch__source" data-search-exclude markdown>',
      `<div class="site-switch__scroll" role="group" aria-label="${code}" tabindex="0" markdown>`,
      '',
      `${fence}text`,
      source,
      fence,
      '',
      '</div>',
      '',
      link,
      '',
      '</div>',
      '</div>',
      '</div>',
    ].join('\n');
  });
}
