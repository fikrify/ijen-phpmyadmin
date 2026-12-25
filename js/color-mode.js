// Light and dark mode. Loaded in <head> before the stylesheets, so the stored
// mode applies before the first paint.
(function () {
  const root = document.documentElement;
  const storageKey = 'ranu-color-mode';
  const isLight = () => root.dataset.bsTheme === 'light';

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  if (readPreference(storageKey) === 'light') {
    root.dataset.bsTheme = 'light';
  }

  function initMobileNavigation() {
    const navigation = document.getElementById('pma_navigation');
    const panel = navigation?.querySelector(':scope > #pma_navigation_content');
    if (!panel) {
      return;
    }

    const phone = window.matchMedia('(max-width: 768px)');
    let loadedOnPhone = phone.matches;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'ranu_mobile_navigation_toggle';
    toggle.title = 'Database navigation';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    panel.inert = phone.matches;
    panel.before(toggle);

    const isOpen = () => phone.matches && toggle.getAttribute('aria-expanded') === 'true';
    const resize = () => window.dispatchEvent(new Event('resize'));
    const close = function (returnFocus) {
      toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) {
        toggle.focus();
      }
      panel.inert = phone.matches;
    };

    phone.addEventListener('change', function () {
      close(false);
      if (phone.matches) {
        return;
      }

      const side = root.dir === 'rtl' ? 'right' : 'left';
      const margin = side === 'right' ? 'marginRight' : 'marginLeft';
      // Native sizing can run on mobile even after a desktop load if the
      // saved width arrives after the viewport changes.
      if (!loadedOnPhone && navigation.style.width === document.body.style[margin]) {
        return;
      }
      loadedOnPhone = false;

      const saved = readPreference('NavigationWidth');
      const configured = navigation.dataset.configNavigationWidth;
      const preferred = /^\d+$/.test(saved) ? Number(saved) :
        /^\d+$/.test(configured) ? Number(configured) : 240;
      const width = Math.min(preferred, root.clientWidth - 100);
      const resizer = document.getElementById('pma_navigation_resizer');
      const collapser = document.getElementById('pma_navigation_collapser');

      navigation.style.width = `${width}px`;
      document.body.style[margin] = `${width}px`;
      resizer.style[side] = collapser.style[side] = `${width}px`;
      resizer.style.width = width ? '3px' : '0px';
      const title = width ? window.Messages?.strHidePanel : window.Messages?.strShowPanel;
      if (title) {
        collapser.title = title;
      }
      for (const id of ['floating_menubar', 'pma_console']) {
        const element = document.getElementById(id);
        if (element) {
          element.style[margin] = `${width ? width + 1 : 0}px`;
        }
      }
      resize();
    });

    toggle.addEventListener('click', function () {
      if (isOpen()) {
        close(false);
      } else if (phone.matches) {
        toggle.setAttribute('aria-expanded', 'true');
        panel.inert = false;
        resize();
      }
    });

    navigation.addEventListener('click', function (event) {
      // The scrim is a pseudo-element of the navigation container.
      if (isOpen() && event.target === navigation) {
        close(true);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (isOpen() && event.key === 'Escape' && !event.target.closest('.modal, .ui-dialog')) {
        event.preventDefault();
        close(true);
      }
    });

    document.addEventListener('focusin', function (event) {
      if (isOpen() && event.target !== toggle && !panel.contains(event.target)) {
        close(false);
      }
    });

    // phpMyAdmin replaces this direct body child on route changes, not
    // when a tree branch expands or its filter updates.
    new MutationObserver(function (records) {
      if (!isOpen()) {
        return;
      }
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.id === 'page_content') {
            close(true);
            return;
          }
        }
      }
    }).observe(document.body, { childList: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNavigation();

    // Absent on the login page, which has no toolbar.
    const toolbar = document.getElementById('page_nav_icons');
    if (!toolbar) {
      return;
    }

    const icon = document.createElement('span');
    icon.className = 'icon';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'color_mode_toggle';
    toggle.append(icon);

    const label = function () {
      toggle.title = isLight() ? 'Switch to dark mode' : 'Switch to light mode';
      toggle.setAttribute('aria-label', toggle.title);
    };

    toggle.addEventListener('click', function () {
      if (isLight()) {
        delete root.dataset.bsTheme;
      } else {
        root.dataset.bsTheme = 'light';
      }
      label();
      try {
        localStorage.setItem(storageKey, isLight() ? 'light' : 'dark');
      } catch {
        // The switch still works on this page when storage is unavailable.
      }
    });

    label();
    toolbar.append(toggle);
  });

  document.addEventListener('click', function (event) {
    // phpMyAdmin scrolls the document; standalone Browse scrolls its card.
    if (!event.ctrlKey && !event.metaKey && event.target.closest('#goto_pagetop, #server-breadcrumb')) {
      document.querySelector('#page_content:has(> .sqlqueryresults .table_results)')?.scrollTo({ top: 0 });
    }

    // Designer's table list likewise targets a scroller inside the page.
    const name = event.target.closest('.designer_Tabs, .designer_Tabs2');
    if (name) {
      document.getElementById(name.getAttribute('designer_url_table_name'))
        ?.scrollIntoView({ block: 'center', inline: 'center' });
    }
  });
}());
