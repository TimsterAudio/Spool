#!/bin/bash
# Launches Spool in a minimal, chrome-less window (no toolbar, address bar,
# tabs, or bookmarks) using a Chromium-based browser's "app mode".
cd "$(dirname "$0")"
DIR="$(pwd)"
INDEX="file://$DIR/spool.html"

if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args --app="$INDEX" --window-size=800,800
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args --app="$INDEX" --window-size=800,800
elif [ -d "/Applications/Brave Browser.app" ]; then
  open -na "Brave Browser" --args --app="$INDEX" --window-size=800,800
else
  echo "No Chrome, Edge, or Brave found in /Applications."
  echo "Opening in your default browser instead — it will show normal browser controls."
  sleep 2
  open "$INDEX"
fi
