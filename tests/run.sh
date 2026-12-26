#!/bin/sh
# يجرب الموقع والقواعد على محاكي Firebase. يحتاج Java 21 و playwright و firebase-tools@14.10.0
set -e
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir "$T/site"; cp build/index.html build/firebase.js "$T/site/"; cp tests/test.js tests/firebase.json firestore.rules "$T/"
echo "window.OFFICE_CONFIG={apiKey:'fake',projectId:'demo-office',authDomain:'x',emulator:true}" > "$T/site/config.js"
cd "$T"; ${FIREBASE:-firebase} emulators:exec --project demo-office "node test.js"
