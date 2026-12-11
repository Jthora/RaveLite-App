#!/usr/bin/env bash
#
# Build the web app and publish it to Firebase Hosting:
# https://ravelite-app.web.app
#
# Needs the Firebase CLI, logged in with access to the ravelite-app
# project (`firebase login`). Hosting holds static files only. Nothing a
# person logs is sent to it.
#
set -euo pipefail

cd "$(dirname "$0")/.."

( cd RaveLiteApp && yarn -s web:build )
firebase deploy --only hosting --project ravelite-app

echo
echo "Live at https://ravelite-app.web.app"
