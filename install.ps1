# Installs the latest release of the Ranu theme into phpMyAdmin on Windows, or
# restores it after an upgrade:
#
#   irm https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.ps1 | iex
#
# Looks for XAMPP in C:\xampp. Pass phpMyAdmin's directory if it is somewhere
# else:
#
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/fikrify/ranu-phpmyadmin/main/install.ps1))) D:\xampp\phpMyAdmin
#
# Safe to run again: a theme that already has a manifest is left as it is, so
# delete it first to update. install.sh does the same on macOS and Linux.
param([string]$PhpMyAdmin = 'C:\xampp\phpMyAdmin')

# A scope of its own, so `iex` leaves the session's preferences alone. Errors are
# thrown because `exit` would close the window.
& {
    $ErrorActionPreference = 'Stop'

    if (-not (Test-Path -LiteralPath "$PhpMyAdmin\templates\header.twig")) {
        throw "phpMyAdmin not found in $PhpMyAdmin"
    }

    $pma = (Resolve-Path -LiteralPath $PhpMyAdmin).ProviderPath
    $theme = Join-Path $pma 'themes\ranu'
    $header = Join-Path $pma 'templates\header.twig'

    if (Test-Path -LiteralPath (Join-Path $theme 'theme.json') -PathType Leaf) {
        Write-Host "Theme already in $theme"
    } else {
        if (Test-Path -LiteralPath $theme) {
            if (-not (Test-Path -LiteralPath $theme -PathType Container)) {
                throw "Cannot install into ${theme}: expected a directory"
            }
            if (Get-ChildItem -LiteralPath $theme -Force | Select-Object -First 1) {
                throw "Incomplete theme in ${theme}: move it aside before reinstalling"
            }
        }

        if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
            throw 'Git not found: install it from https://git-scm.com/downloads, then open a new PowerShell window'
        }

        $tag = (Invoke-RestMethod https://api.github.com/repos/fikrify/ranu-phpmyadmin/releases/latest).tag_name
        git -c advice.detachedHead=false clone --branch $tag https://github.com/fikrify/ranu-phpmyadmin.git $theme
        if ($LASTEXITCODE -ne 0) {
            throw "Cannot clone the theme into $theme"
        }
    }

    # A theme can only ship CSS, so phpMyAdmin's page header has to load the
    # script behind the light and dark switch, before the stylesheets.
    $html = [IO.File]::ReadAllText($header)
    if ($html.Contains("ends with '/ranu'")) {
        Write-Host "Light and dark switch already in $header"
        return
    }

    $link = $html.IndexOf('/jquery/jquery-ui.css')
    if ($link -lt 0) {
        throw "Cannot add the light and dark switch: $header has no jquery-ui.css link"
    }

    $script = @'
  {% if theme_path ends with '/ranu' %}<script src="{{ theme_path }}/js/color-mode.js?{{ version }}"></script>{% endif %}
'@
    $newline = if ($html.Contains("`r`n")) { "`r`n" } else { "`n" }
    $lineStart = $html.LastIndexOf("`n", $link) + 1
    # Writes UTF-8 without a byte order mark, which Set-Content would add.
    [IO.File]::WriteAllText($header, $html.Insert($lineStart, $script + $newline))
    Write-Host "Light and dark switch added to $header"
}
