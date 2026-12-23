// Light and dark mode. Loaded in <head> before the stylesheets, so the stored
// mode applies before the first paint.
(function () {
  const root = document.documentElement;
  const storageKey = 'feasibly-color-mode';
  const isLight = () => root.dataset.bsTheme === 'light';

  if (localStorage.getItem(storageKey) === 'light') {
    root.dataset.bsTheme = 'light';
  }

  document.addEventListener('DOMContentLoaded', function () {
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
}());
