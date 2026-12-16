#!/usr/bin/env bash
# Build and publish dist/ to the gh-pages branch (GitHub Pages).
set -e
cd "$(dirname "$0")"
node node_modules/vite/bin/vite.js build >/dev/null
cd dist && touch .nojekyll && rm -rf .git && git init -q -b gh-pages
git -c user.name="$(cd .. && git config user.name)" -c user.email="$(cd .. && git config user.email)" add -A
git -c user.name="$(cd .. && git config user.name)" -c user.email="$(cd .. && git config user.email)" commit -q -m "Deploy $(date +%F\ %H:%M)"
git push -q -f "$(cd .. && git remote get-url origin)" gh-pages
rm -rf .git
