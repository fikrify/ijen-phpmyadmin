#!/bin/sh
# Installs Feasibly into phpMyAdmin, or restores it after an upgrade:
#
#   curl -fsSL https://raw.githubusercontent.com/fikrify/feasibly-phpmyadmin/main/install.sh | sh
#
# Finds phpMyAdmin from Homebrew or XAMPP. Pass its directory if it is
# somewhere else:
#
#   sh install.sh /var/www/phpmyadmin
#
# On Windows, run it in Git Bash, or install.ps1 in PowerShell; keep the two in
# step. Safe to run again: a theme that is already there is left as it is.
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
theme="$pma/themes/feasibly"
header="$pma/templates/header.twig"

if [ ! -f "$header" ]; then
  echo "phpMyAdmin not found in $pma" >&2
  exit 1
fi

if [ -e "$theme" ]; then
  echo "Theme already in $theme"
else
  git clone https://github.com/fikrify/feasibly-phpmyadmin.git "$theme"
fi

# A theme can only ship CSS, so phpMyAdmin's page header has to load the script
# behind the light and dark switch, before the stylesheets.
if grep -q 'js/color-mode\.js' "$header"; then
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
  {% if theme_path ends with '/feasibly' %}<script src="{{ theme_path }}/js/color-mode.js?{{ version }}"></script>{% endif %}
TWIG
)
script=$script awk '/\/jquery\/jquery-ui\.css/ && !done { print ENVIRON["script"]; done = 1 } { print }' "$header" > "$patched"
# Written in place, so the file keeps its owner and permissions.
cat "$patched" > "$header"
echo "Light and dark switch added to $header"
