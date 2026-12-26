const updateKitsuformNavigation = () => {
  for (const sidebar of document.querySelectorAll('.md-sidebar')) {
    const primaryNavigation = sidebar.querySelector('.md-nav--primary.md-nav--lifted');
    const activeTopLevelItem = primaryNavigation?.querySelector(
      ':scope > .md-nav__list > .md-nav__item--active',
    );
    const links = [...sidebar.querySelectorAll('a.md-nav__link[href]')]
      .filter((link) => !link.closest('[hidden]'))
      .map((link) => link.href);
    const sparse = activeTopLevelItem
      ? !activeTopLevelItem.classList.contains('md-nav__item--nested')
      : new Set(links).size <= 1;
    sidebar.classList.toggle('kitsu-sidebar--sparse', sparse);
  }
};

/* A table that scrolls sideways has to be reachable with the keyboard. */
const updateKitsuformTables = () => {
  for (const wrapper of document.querySelectorAll('.md-typeset__table')) {
    if (wrapper.scrollWidth > wrapper.clientWidth) wrapper.tabIndex = 0;
    else wrapper.removeAttribute('tabindex');
  }
};

const updateKitsuformPage = () => {
  updateKitsuformNavigation();
  updateKitsuformTables();
};

window.addEventListener('resize', updateKitsuformTables);

if (typeof document$ !== 'undefined') {
  document$.subscribe(updateKitsuformPage);
} else {
  document.addEventListener('DOMContentLoaded', updateKitsuformPage);
}
