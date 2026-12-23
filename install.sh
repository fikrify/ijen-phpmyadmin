#!/bin/sh
# Installs Feasibly into phpMyAdmin, or restores it after an upgrade:
#
#   curl -fsSL https://raw.githubusercontent.com/fikrify/feasibly-phpmyadmin/main/install.sh | sh
#
# Pass phpMyAdmin's directory if it does not come from Homebrew:
#
#   sh install.sh /var/www/phpmyadmin
#
# Safe to run again: a theme that is already there is left as it is.
set -eu

pma=${1:-$(brew --prefix phpmyadmin)/share/phpmyadmin}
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
