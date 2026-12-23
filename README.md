# Feasibly

A theme for phpMyAdmin 5.2 with a dark and a light mode. A button in the top
toolbar switches between them, and your browser remembers the choice.

| Dark | Light |
| --- | --- |
| ![Browsing a table in dark mode](screenshots/browse-dark.webp) | ![Browsing a table in light mode](screenshots/browse-light.webp) |
| ![The SQL editor in dark mode](screenshots/sql-dark.webp) | ![The SQL editor in light mode](screenshots/sql-light.webp) |
| ![The designer in dark mode](screenshots/designer-dark.webp) | ![The designer in light mode](screenshots/designer-light.webp) |

## Install

You need [Git](https://git-scm.com/downloads). Then run:

```sh
curl -fsSL https://raw.githubusercontent.com/fikrify/feasibly-phpmyadmin/main/install.sh | sh
```

The script finds phpMyAdmin in these places:

| Setup | Directory | Where to run it |
| --- | --- | --- |
| Homebrew | `$(brew --prefix)/opt/phpmyadmin/share/phpmyadmin` | Terminal |
| XAMPP on macOS | `/Applications/XAMPP/xamppfiles/phpmyadmin` | Terminal |
| XAMPP on Linux | `/opt/lampp/phpmyadmin` | Terminal |
| XAMPP on Windows | `C:\xampp\phpMyAdmin` | Git Bash, which comes with Git for Windows |

If you see "Permission denied", replace `| sh` with `| sudo sh`.

If phpMyAdmin is somewhere else, or you have more than one, add its directory.
In Git Bash, write `D:\xampp\phpMyAdmin` as `/d/xampp/phpMyAdmin`:

```sh
curl -fsSL https://raw.githubusercontent.com/fikrify/feasibly-phpmyadmin/main/install.sh | sh -s /path/to/phpmyadmin
```

Then open phpMyAdmin and choose **Feasibly** under **Appearance settings** on
the home page. To make it the default for everyone, add this to
`config.inc.php`:

```php
$cfg['ThemeDefault'] = 'feasibly';
```

### By hand

1. Clone this repository into phpMyAdmin's `themes` directory as `feasibly`:

   ```sh
   git clone https://github.com/fikrify/feasibly-phpmyadmin.git themes/feasibly
   ```

2. In phpMyAdmin's `templates/header.twig`, add this line above the one that
   links `jquery-ui.css`. Without it the theme works, but stays dark:

   ```twig
   {% if theme_path ends with '/feasibly' %}<script src="{{ theme_path }}/js/color-mode.js?{{ version }}"></script>{% endif %}
   ```

## Update

Run `git pull` in `themes/feasibly`, with `sudo` if you installed with it. Then
reload phpMyAdmin with <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> +
<kbd>R</kbd>.

Upgrading phpMyAdmin itself can remove the theme. Run the install command again
to bring it back.

## Development

The styles are in `tailwind/` and build into `css/` with Tailwind CSS:

```sh
pnpm install
pnpm run build:css
```

`pnpm run build:icons` redraws the icons in `img/` from Tabler Icons. Do not
edit `css/` or `tailwind/base/icons.css` by hand.
