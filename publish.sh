#!/usr/bin/env bash
# Publish the site.
#
#   ./publish.sh                 → commits everything changed and pushes
#   ./publish.sh "my message"    → same, with your own commit message
#
# The GitHub token lives in the macOS keychain, so this never asks for
# credentials. GitHub Pages rebuilds on its own within about a minute.

set -euo pipefail
cd "$(dirname "$0")"

SITE_URL="https://kupalsa.github.io/Operatore-Portfolio-Video-Editor-/"
MESSAGE="${1:-Update site}"

if [[ -z "$(git status --porcelain)" ]]; then
  echo "אין שינויים לפרסום."
  echo "האתר: $SITE_URL"
  exit 0
fi

echo "משנה:"
git status --short

git add -A
git commit -q -m "$MESSAGE"
git push -q origin main

echo
echo "פורסם ✓  (עולה לאוויר תוך כדקה)"
echo "  דף הבית:      $SITE_URL"
echo "  בניית הצעה:   ${SITE_URL}builder.html"
echo "  שאלון לקוחות: ${SITE_URL}intake.html"
