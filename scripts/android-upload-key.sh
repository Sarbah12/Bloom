#!/usr/bin/env bash
# Creates Bloom's Android upload key, once. Run it yourself in Terminal:
#
#   bash scripts/android-upload-key.sh
#
# It asks for a password (twice), writes the key to ~/.bloom/bloom-upload.jks
# and adds the four BLOOM_UPLOAD_* settings to ~/.gradle/gradle.properties,
# where Gradle reads them for release builds (plugins/with-android-release-signing.js).
# Nothing is written into this repository.
#
# Back up ~/.bloom/bloom-upload.jks and the password (a password manager is
# ideal). With Play App Signing, Google holds the real app signing key and can
# reset a lost upload key, but that takes a support request and a few days.
set -euo pipefail

JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
KEYTOOL="$JAVA_HOME/bin/keytool"
DIR="$HOME/.bloom"
STORE="$DIR/bloom-upload.jks"
ALIAS="bloom-upload"
PROPS="$HOME/.gradle/gradle.properties"

if [[ -f "$STORE" ]]; then
  echo "An upload key already exists at $STORE — not replacing it."
  exit 1
fi
if grep -q '^BLOOM_UPLOAD_STORE_FILE=' "$PROPS" 2>/dev/null; then
  echo "$PROPS already has BLOOM_UPLOAD_* settings — remove them first if you really want a new key."
  exit 1
fi

read -r -s -p "Choose a password for the upload key (at least 8 characters): " PASS; echo
read -r -s -p "Type it again: " PASS2; echo
if [[ "$PASS" != "$PASS2" ]]; then echo "The passwords don't match."; exit 1; fi
if [[ ${#PASS} -lt 8 ]]; then echo "Use at least 8 characters."; exit 1; fi

mkdir -p "$DIR"
chmod 700 "$DIR"
"$KEYTOOL" -genkeypair -v -storetype PKCS12 \
  -keystore "$STORE" -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "$PASS" -keypass "$PASS" \
  -dname "CN=Bloom, O=Bloom" >/dev/null
chmod 600 "$STORE"

mkdir -p "$(dirname "$PROPS")"
{
  echo ""
  echo "# Bloom Android upload key (scripts/android-upload-key.sh)"
  echo "BLOOM_UPLOAD_STORE_FILE=$STORE"
  echo "BLOOM_UPLOAD_STORE_PASSWORD=$PASS"
  echo "BLOOM_UPLOAD_KEY_ALIAS=$ALIAS"
  echo "BLOOM_UPLOAD_KEY_PASSWORD=$PASS"
} >> "$PROPS"
chmod 600 "$PROPS"

echo "Done. Upload key: $STORE"
echo "Back it up, with its password, somewhere safe."
