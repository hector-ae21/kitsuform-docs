/*
 * Every language has its own search index under its folder. The theme asks for
 * the one of the default language, so another language redirects that request.
 * The search dialog of the theme speaks only English, so its interface texts are
 * translated as it renders them; the results are left as they are.
 */
(() => {
  const language = document.documentElement.lang;
  if (language === 'en') return;
  const Request = window.XMLHttpRequest;

  window.XMLHttpRequest = class extends Request {
    open(method, url, ...rest) {
      super.open(method, String(url).replace(/\/search\.json$/, `/${language}/search.json`), ...rest);
    }
  };

  const translations = {
    es: {
      results: ['resultado', 'resultados'],
      texts: new Map([
        ['Search', 'Buscar'],
        ['Close search', 'Cerrar la búsqueda'],
        ['Filters', 'Filtros'],
        ['Tags', 'Etiquetas'],
        [
          'Use Up and Down arrow keys to move between tags. Press Space or Enter to toggle a tag.',
          'Usa las flechas arriba y abajo para moverte entre las etiquetas. Pulsa Espacio o Intro para activar o desactivar una.',
        ],
        ['Search results', 'Resultados de la búsqueda'],
        ['No results', 'Sin resultados'],
        ['Loading search\u2026', 'Cargando la búsqueda\u2026'],
        [
          'Search is unavailable. Reload the page to try again.',
          'La búsqueda no está disponible. Recarga la página para volver a intentarlo.',
        ],
      ]),
    },
  }[language];
  if (!translations) return;

  const translate = (value) => {
    const found = /^([\d,]+) results?$/.exec(value);
    if (!found) return translations.texts.get(value);
    const count = Number(found[1].replaceAll(',', ''));
    return `${new Intl.NumberFormat(language).format(count)} ${translations.results[count === 1 ? 0 : 1]}`;
  };

  const apply = (dialog) => {
    for (const element of dialog.querySelectorAll('[aria-label], [placeholder]')) {
      if (element.closest('[role="option"]')) continue;
      for (const name of ['aria-label', 'placeholder']) {
        const text = translate(element.getAttribute(name));
        if (text) element.setAttribute(name, text);
      }
    }
    for (const element of dialog.querySelectorAll('[role="status"], h3, h4, [id$="-hint"]')) {
      if (element.closest('[role="listbox"]')) continue;
      for (const node of element.childNodes) {
        const text = node.nodeType === 3 && translate(node.data);
        if (text) node.data = text;
      }
    }
  };

  /* The theme renders the dialog in the shadow root of an element it appends to the body. */
  const watch = (host) => {
    const root = host.shadowRoot;
    if (!root) return;
    new MutationObserver(() => apply(root)).observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ['aria-label', 'placeholder'],
    });
    apply(root);
  };

  document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver((records) => {
      for (const record of records) record.addedNodes.forEach(watch);
    }).observe(document.body, { childList: true });
    [...document.body.children].forEach(watch);
  });
})();
