// Light and dark mode. Loaded in <head> before the stylesheets, so the stored
// mode applies before the first paint.
(function () {
  const root = document.documentElement;
  const storageKey = 'ranu-color-mode';
  const isLight = () => root.dataset.bsTheme === 'light';

  if (localStorage.getItem(storageKey) === 'light') {
    root.dataset.bsTheme = 'light';
  }

  function initMobileNavigation() {
    const navigation = document.getElementById('pma_navigation');
    const panel = navigation?.querySelector(':scope > #pma_navigation_content');
    if (!panel) {
      return;
    }

    const phone = window.matchMedia('(max-width: 768px)');
    let restoreOnDesktop = phone.matches;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'ranu_mobile_navigation_toggle';
    toggle.title = 'Database navigation';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    panel.before(toggle);

    const isOpen = () => phone.matches && toggle.getAttribute('aria-expanded') === 'true';
    const resize = () => window.dispatchEvent(new Event('resize'));
    const close = function (returnFocus) {
      toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) {
        toggle.focus();
      }
    };

    phone.addEventListener('change', function () {
      close(false);
      if (phone.matches || !restoreOnDesktop) {
        return;
      }
      restoreOnDesktop = false;

      // A phone load applies the saved width as a full-screen overlay.
      // Restore the native desktop offsets without saving a new preference.
      const saved = localStorage.getItem('NavigationWidth');
      const configured = navigation.dataset.configNavigationWidth;
      const preferred = /^\d+$/.test(saved) ? Number(saved) :
        /^\d+$/.test(configured) ? Number(configured) : 240;
      const width = Math.min(preferred, root.clientWidth - 100);
      const side = root.dir === 'rtl' ? 'right' : 'left';
      const margin = side === 'right' ? 'marginRight' : 'marginLeft';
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
      localStorage.setItem(storageKey, isLight() ? 'light' : 'dark');
      label();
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
