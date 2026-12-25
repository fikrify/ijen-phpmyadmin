# Ranu phpMyAdmin

Two themes for phpMyAdmin 5.2: **Ranu Light** and **Ranu Dark**. Select either
with phpMyAdmin's built-in theme picker. Neither requires a JavaScript hook
or changes to phpMyAdmin's templates.

On phones, the database tree and page tabs have separate menus. Browse keeps
results and controls in a scrollable panel on browsers that support CSS anchor
positioning; other browsers use page scrolling.

| Dark | Light |
| --- | --- |
| ![Browsing a table in dark mode](screenshots/browse-dark.webp) | ![Browsing a table in light mode](screenshots/browse-light.webp) |
| ![Table structure in dark mode](screenshots/structure-dark.webp) | ![Table structure in light mode](screenshots/structure-light.webp) |
| ![The SQL editor in dark mode](screenshots/sql-dark.webp) | ![The SQL editor in light mode](screenshots/sql-light.webp) |
| ![The designer in dark mode](screenshots/designer-dark.webp) | ![The designer in light mode](screenshots/designer-light.webp) |

## Install

Download the Light or Dark ZIP (or both) from the [latest release](https://github.com/fikrify/ranu-phpmyadmin/releases/latest)
and extract it into phpMyAdmin's `themes/` directory.

To build from source instead:

```sh
pnpm install
pnpm run build
```

Copy the desired directories from `dist/` into phpMyAdmin's `themes/`
directory. In either case, keep the `ranu-light` and `ranu-dark` directory
names so both can be installed side by side.

On the phpMyAdmin home page, choose **Ranu Light** or **Ranu Dark** under
**Appearance settings → Theme**. To set the server default, use `ranu-light`
or `ranu-dark` in `config.inc.php`:

```php
$cfg['ThemeDefault'] = 'ranu-dark';
```

To update, download or build the new version and replace the installed
variant directories.

## Legacy toolbar switch

The original **Ranu** theme is still available for installations where you
can edit phpMyAdmin's header. It includes the toolbar mode switch and the
keyboard-accessible mobile drawer.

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

### Update the legacy theme

Delete `themes/ranu` and run the legacy install command again to get the latest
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

The styles are in `tailwind/`. `pnpm run build` regenerates the fonts and
icons, then builds both installable directories under `dist/`.
`pnpm run build:css` rebuilds both packages using the existing fonts and icons.
`pnpm run build:legacy` separately rebuilds the toolbar-switch CSS in `css/`.
Do not edit the generated CSS or `tailwind/base/icons.css` by hand.

## Submit to phpMyAdmin

Ranu Light and Ranu Dark 1.3.0 were submitted in
[phpmyadmin/themes#124](https://github.com/phpmyadmin/themes/pull/124).

For future submissions:

1. Build both themes with `pnpm run build`. Their `theme.json` versions come
   from `package.json`; `supports` lists the phpMyAdmin series separately.
2. Fork [phpmyadmin/themes](https://github.com/phpmyadmin/themes/fork) and
   copy `dist/ranu-light` and `dist/ranu-dark` to the root of a branch in
   that fork. Submit only those generated directories, not this repository.
3. From the fork's root, run `./lint-theme.sh ranu-light` and
   `./lint-theme.sh ranu-dark`. Commit and push both directories, then
   [open a pull request](https://github.com/phpmyadmin/themes/compare) against
   `phpmyadmin/themes:master`. Mention that both palettes install side by side
   on phpMyAdmin 5.2 and use the native theme picker without a header patch.

See phpMyAdmin's [theme contribution instructions](https://github.com/phpmyadmin/themes#how-to-contribute).

## License

Ranu phpMyAdmin is licensed under the [GNU General Public License v2.0](LICENSE), as
phpMyAdmin is. The fonts, icons and libraries it includes keep their own
licenses, listed in [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES).
