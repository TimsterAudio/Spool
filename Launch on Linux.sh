#!/bin/bash
# Launches Spool in a minimal, chrome-less window (no toolbar, address bar,
# tabs, or bookmarks) using a Chromium-based browser's "app mode".
cd "$(dirname "$0")"
DIR="$(pwd)"
INDEX="file://$DIR/spool.html"

echo "Spool launcher — looking for a Chromium-based browser..."

# 1. Try common PATH binary names first
for browser in google-chrome google-chrome-stable chromium chromium-browser \
               microsoft-edge microsoft-edge-stable brave-browser brave \
               vivaldi vivaldi-stable; do
  if command -v "$browser" >/dev/null 2>&1; then
    echo "Found '$browser' on PATH — launching."
    "$browser" --app="$INDEX" --window-size=800,800 >/dev/null 2>&1 &
    exit 0
  fi
done

# 2. Try Flatpak installs
if command -v flatpak >/dev/null 2>&1; then
  for app_id in org.chromium.Chromium com.google.Chrome com.microsoft.Edge com.brave.Browser com.vivaldi.Vivaldi; do
    if flatpak list --app 2>/dev/null | grep -qi "$app_id"; then
      echo "Found Flatpak app '$app_id' — launching."
      flatpak run "$app_id" --app="$INDEX" --window-size=800,800 >/dev/null 2>&1 &
      exit 0
    fi
  done
fi

# 3. Try Snap installs
if command -v snap >/dev/null 2>&1; then
  for snap_name in chromium; do
    if snap list 2>/dev/null | grep -qi "^$snap_name "; then
      echo "Found Snap package '$snap_name' — launching."
      "$snap_name" --app="$INDEX" --window-size=800,800 >/dev/null 2>&1 &
      exit 0
    fi
  done
fi

# 4. Nothing Chromium-based found — fall back to whatever default browser exists
echo ""
echo "No Chromium-based browser (Chrome/Chromium/Edge/Brave/Vivaldi) was found"
echo "via PATH, Flatpak, or Snap. Opening in your default browser instead —"
echo "it will show normal browser controls (address bar, tabs, etc.), since"
echo "only Chromium-based browsers support the chrome-less 'app mode' used here."
echo ""

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$INDEX"
elif command -v firefox >/dev/null 2>&1; then
  firefox "$INDEX"
else
  echo "Could not find xdg-open or firefox either."
  echo "Please open this file manually in any browser:"
  echo "  $DIR/spool.html"
fi

echo ""
read -p "Press Enter to close this window..."
