#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ "$(uname -s)" != Darwin ]]; then echo "macOS 13 veya üzeri gerekir."; exit 1; fi
if ! /usr/bin/xcode-select -p >/dev/null 2>&1; then
 echo "Apple komut satırı araçları kurulduktan sonra aynı komutu tekrar çalıştır."
 /usr/bin/xcode-select --install
 exit 1
fi
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
app="$stage/Mirmir.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp mac/Info.plist "$app/Contents/"
cp docs/{desktop.html,desktop.js,pet.js,life.js,peynir.png} "$app/Contents/Resources/"
if [[ -f profile.json && "${1:-}" != "--release" ]]; then cp profile.json "$app/Contents/Resources/"; fi
/usr/bin/plutil -lint "$app/Contents/Info.plist"
/usr/bin/xcrun swiftc -swift-version 5 -target "$(uname -m)-apple-macosx13.0" -O mac/main.swift -o "$app/Contents/MacOS/Mirmir"
if [[ "${1:-}" == "--release" ]]; then
  test -n "${RUNNER_TEMP:-}"
  mv "$app" "$RUNNER_TEMP/Mirmir.app"
  exit 0
fi
/usr/bin/codesign --force --sign - "$app"
/usr/bin/codesign --verify --strict --verbose=2 "$app"
if [[ "${1:-}" == "--check" ]]; then exit 0; fi
mkdir -p "$HOME/Applications"
dest="$HOME/Applications/Mirmir.app"
if [[ -e "$dest" ]]; then dest="$HOME/Applications/Mirmir-$(date +%Y%m%d-%H%M%S).app"; fi
if [[ -e "$dest" ]]; then echo "Hedef klasör kullanımda."; exit 1; fi
mv "$app" "$dest"
/usr/bin/open -n "$dest"
