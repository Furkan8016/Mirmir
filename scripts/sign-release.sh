#!/bin/bash
# Run only on a fresh, protected GitHub-hosted macOS runner.
set -euo pipefail
umask 077
: "${RUNNER_TEMP:?}" "${APPLE_CERT_P12:?}" "${APPLE_CERT_PASSWORD:?}" "${APPLE_API_KEY:?}" "${APPLE_KEY_ID:?}" "${APPLE_ISSUER:?}"
[[ "$APPLE_KEY_ID" =~ ^[A-Za-z0-9]+$ ]]
dir="$(mktemp -d "$RUNNER_TEMP/signing.XXXXXX")"
app="$RUNNER_TEMP/Mirmir.app"
keychain="$dir/build.keychain-db"
key="$dir/AuthKey_$APPLE_KEY_ID.p8"
password="$(openssl rand -hex 28)"
cleanup() {
 security delete-keychain "$keychain" >/dev/null 2>&1 || true
 rm -rf "$dir"
}
trap cleanup EXIT
printf '%s' "$APPLE_CERT_P12" | /usr/bin/base64 -D > "$dir/id.p12"
printf '%s' "$APPLE_API_KEY" | /usr/bin/base64 -D > "$key"
unset APPLE_CERT_P12 APPLE_API_KEY
security create-keychain -p "$password" "$keychain"
security unlock-keychain -p "$password" "$keychain"
security import "$dir/id.p12" -k "$keychain" -P "$APPLE_CERT_PASSWORD" -T /usr/bin/codesign
unset APPLE_CERT_PASSWORD
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$password" "$keychain" >/dev/null
identity="$(security find-identity -v -p codesigning "$keychain" | awk '/Developer ID Application:/{print $2}')"
[[ "$identity" =~ ^[A-Fa-f0-9]{40}$ ]] || { echo "One valid Developer ID Application identity is required"; exit 1; }
codesign --keychain "$keychain" --options runtime --timestamp --force --sign "$identity" "$app"
codesign --verify --strict --verbose=2 "$app"
ditto -c -k --keepParent "$app" "$dir/submit.zip"
xcrun notarytool submit "$dir/submit.zip" --key "$key" --key-id "$APPLE_KEY_ID" --issuer "$APPLE_ISSUER" --wait --timeout 20m --output-format json > "$dir/result.json"
test "$(plutil -extract status raw "$dir/result.json")" = Accepted
xcrun stapler staple "$app"
xcrun stapler validate "$app"
spctl --assess --type execute -vv "$app"
