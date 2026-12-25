#!/bin/sh
# Installs the latest release of the Ranu theme into phpMyAdmin, or restores it
# after an upgrade:
#
#   curl -fsSL https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.sh | sh
#
# Finds phpMyAdmin from Homebrew or XAMPP. Pass its directory if it is
# somewhere else:
#
#   sh install.sh /var/www/phpmyadmin
#
# On Windows, run it in Git Bash, or install.ps1 in PowerShell; keep the two in
# step. Safe to run again: a theme that already has a manifest is left as it
# is, so delete it first to update.
set -eu

if [ $# -eq 0 ]; then
  # Homebrew, then XAMPP on macOS, Linux and Windows
  for pma in \
    "$(brew --prefix 2>/dev/null)/opt/phpmyadmin/share/phpmyadmin" \
    /Applications/XAMPP/xamppfiles/phpmyadmin \
    /opt/lampp/phpmyadmin \
    /c/xampp/phpMyAdmin; do
    if [ -f "$pma/templates/header.twig" ]; then
      set -- "$pma"
      break
    fi
  done
fi

if [ $# -eq 0 ]; then
  echo "phpMyAdmin not found: pass its directory, as in: sh install.sh /var/www/phpmyadmin" >&2
  exit 1
fi

pma=$1
theme="$pma/themes/ranu"
header="$pma/templates/header.twig"

if [ ! -f "$header" ]; then
  echo "phpMyAdmin not found in $pma" >&2
  exit 1
fi

if [ -f "$theme/theme.json" ]; then
  echo "Theme already in $theme"
else
  if [ -e "$theme" ] || [ -L "$theme" ]; then
    if [ ! -d "$theme" ]; then
      echo "Cannot install into $theme: expected a directory" >&2
      exit 1
    fi
    entries=$(ls -A -- "$theme")
    if [ -n "$entries" ]; then
      echo "Incomplete theme in $theme: move it aside before reinstalling" >&2
      exit 1
    fi
  fi

  # Redirects to the release's page, whose address ends in its tag.
  release=$(curl -fsSLo /dev/null -w '%{url_effective}' https://github.com/fikrify/ranu-phpmyadmin/releases/latest)
  git -c advice.detachedHead=false clone --branch "${release##*/}" https://github.com/fikrify/ranu-phpmyadmin.git "$theme"
fi

# A theme can only ship CSS, so phpMyAdmin's page header has to load the script
# behind the light and dark switch, before the stylesheets.
if grep -q "ends with '/ranu'" "$header"; then
  echo "Light and dark switch already in $header"
  exit
fi

if ! grep -q '/jquery/jquery-ui\.css' "$header"; then
  echo "Cannot add the light and dark switch: $header has no jquery-ui.css link" >&2
  exit 1
fi

patched=$(mktemp)
trap 'rm -f "$patched"' EXIT
script=$(cat <<'TWIG'
  {% if theme_path ends with '/ranu' %}<script src="{{ theme_path }}/js/color-mode.js?{{ version }}"></script>{% endif %}
TWIG
)
script=$script awk '/\/jquery\/jquery-ui\.css/ && !done { print ENVIRON["script"]; done = 1 } { print }' "$header" > "$patched"
# Written in place, so the file keeps its owner and permissions.
cat "$patched" > "$header"
echo "Light and dark switch added to $header"
