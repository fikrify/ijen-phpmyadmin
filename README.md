# Ranu phpMyAdmin

A theme for phpMyAdmin 5.2 with a dark and a light mode. A button in the top
toolbar switches between them, and your browser remembers the choice.

The latest release (`v1.1.0`) does not include the mobile drawer, separate
page-tab menu, or Browse scroll panels. To use those features now, follow the
[manual install](#by-hand) from `main`. Browse uses page scrolling on browsers
that do not support CSS anchor positioning.

| Dark | Light |
| --- | --- |
| ![Browsing a table in dark mode](screenshots/browse-dark.webp) | ![Browsing a table in light mode](screenshots/browse-light.webp) |
| ![The SQL editor in dark mode](screenshots/sql-dark.webp) | ![The SQL editor in light mode](screenshots/sql-light.webp) |
| ![The designer in dark mode](screenshots/designer-dark.webp) | ![The designer in light mode](screenshots/designer-light.webp) |

## Install

You need [Git](https://git-scm.com/downloads). The scripts install the latest
published release into a new or empty `themes/ranu` directory. If that
directory exists without `theme.json` and is not empty, move it aside before
rerunning the installer.

### macOS and Linux

```sh
curl -fsSL https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.sh | sh
```

The script finds phpMyAdmin in these places:

| Setup | Directory |
| --- | --- |
| Homebrew | `$(brew --prefix)/opt/phpmyadmin/share/phpmyadmin` |
| XAMPP on macOS | `/Applications/XAMPP/xamppfiles/phpmyadmin` |
| XAMPP on Linux | `/opt/lampp/phpmyadmin` |

If phpMyAdmin is somewhere else, or you have more than one, add its directory:

```sh
curl -fsSL https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.sh | sh -s /path/to/phpmyadmin
```

If you see "Permission denied", use `sudo sh` in place of `sh`.

### Windows

In PowerShell:

```powershell
irm https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.ps1 | iex
```

The script looks for XAMPP's phpMyAdmin in `C:\xampp\phpMyAdmin`. If it is
somewhere else, add its directory:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.ps1))) D:\xampp\phpMyAdmin
```

If access is denied, open PowerShell as an administrator.

### Choose the theme

Open phpMyAdmin and choose **Ranu** under **Appearance settings** on the home
page. To make it the default for everyone, add this to `config.inc.php`:

```php
$cfg['ThemeDefault'] = 'ranu';
```

### By hand

1. Clone this repository into phpMyAdmin's `themes` directory as `ranu`:

   ```sh
   git clone https://github.com/fikrify/ranu-phpmyadmin.git themes/ranu
   ```

2. In phpMyAdmin's `templates/header.twig`, add this line above the one that
   links `jquery-ui.css`. It enables the color switch and the keyboard-accessible
   mobile drawer. Without it, Ranu stays dark and uses phpMyAdmin's built-in
   navigation toggle:

   ```twig
   {% if theme_path ends with '/ranu' %}<script src="{{ theme_path }}/js/color-mode.js?{{ version }}"></script>{% endif %}
   ```

## Update

Delete `themes/ranu` and run the install command again to get the latest
release. If you cloned the theme by hand, run `git pull` in `themes/ranu`
instead; that follows `main`, which can be ahead of the latest release. Use
`sudo`, or an administrator's PowerShell, if you needed it to install. Then
reload phpMyAdmin with <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> +
<kbd>R</kbd>.

Upgrading phpMyAdmin itself can remove the theme. Run the install command again
to bring it back.

Ranu was called Ijen before. To move from Ijen, delete `themes/ijen`, run the
install command, and choose **Ranu** in phpMyAdmin. If `config.inc.php` sets
`ThemeDefault` to `ijen`, change it to `ranu`.

## Development

The styles are in `tailwind/` and build into `css/` with Tailwind CSS:

```sh
pnpm install
pnpm run build:css
```

`pnpm run build:icons` redraws the icons in `img/` from Tabler Icons. Do not
edit `css/` or `tailwind/base/icons.css` by hand.

## License

Ranu phpMyAdmin is licensed under the [GNU General Public License v2.0](LICENSE), as
phpMyAdmin is. The fonts, icons and libraries it includes keep their own
licenses, listed in [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES).
