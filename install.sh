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
cat > "$stage/update.swift" <<'SWIFT'
import AppKit
import Foundation
let fm = FileManager.default
let managed = ["io.github.furkan8016.mirmir", "io.github.furkan8016.mirmir2", "io.github.furkan8016.mirmir3"]
func stop(_ reason:String) -> Never { print(reason); exit(1) }
guard (2...3).contains(CommandLine.arguments.count) else { stop("Paket eksik.") }
let app = URL(fileURLWithPath:CommandLine.arguments[1])
let checking = CommandLine.arguments.count == 3 && CommandLine.arguments[2] == "--check"
let home = checking ? app.deletingLastPathComponent() : fm.homeDirectoryForCurrentUser
let directory = home.appendingPathComponent("Applications", isDirectory:true)
try fm.createDirectory(at:directory,withIntermediateDirectories:true)
let dest = directory.appendingPathComponent("Mirmir.app")
func isOurs(_ u:URL) -> Bool {
    let name = u.lastPathComponent
    guard name == "Mirmir.app" || name == "Mirmir2.app" || name.range(of:"^Mirmir-[0-9]{8}-[0-9]{6}[.]app$",options:.regularExpression) != nil,
          let attrs = try? u.resourceValues(forKeys:[.isDirectoryKey,.isSymbolicLinkKey]),
          attrs.isDirectory == true, attrs.isSymbolicLink != true,
          let id = Bundle(url:u)?.bundleIdentifier else { return false }
    return managed.contains(id)
}
if fm.fileExists(atPath:dest.path) && !isOurs(dest) { stop("Aynı isimde başka bir uygulama var. Ona dokunulmadı.") }
let previous = try fm.contentsOfDirectory(at:directory,includingPropertiesForKeys:nil).filter { isOurs($0) }
let running = NSWorkspace.shared.runningApplications.filter {
    guard let url = $0.bundleURL else { return false }
    return previous.contains { $0.standardizedFileURL.path == url.standardizedFileURL.path }
}
for instance in running { _ = instance.terminate() }
let limit = Date().addingTimeInterval(5)
while running.contains(where:{!$0.isTerminated}) && Date() < limit {
    RunLoop.current.run(until: Date().addingTimeInterval(0.05))
}
if running.contains(where:{!$0.isTerminated}) { stop("Pati menüsünden Mırmır’ı kapatıp komutu tekrar çalıştır.") }
let backup = directory.appendingPathComponent(".Mirmir-" + UUID().uuidString + ".app")
let replaced = fm.fileExists(atPath:dest.path)
if replaced { try fm.moveItem(at:dest,to:backup) }
do {
    try fm.moveItem(at:app,to:dest)
} catch {
    if replaced { try? fm.moveItem(at:backup,to:dest) }
    throw error
}
for old in previous.filter({$0.path != dest.path}) + (replaced ? [backup] : []) {
    do {
        if checking { try fm.moveItem(at:old,to:home.appendingPathComponent("retired-" + old.lastPathComponent)) }
        else { try fm.trashItem(at:old,resultingItemURL:nil) }
    }
    catch { print("Önceki kopya kaldı: " + old.path) }
}
SWIFT
/usr/bin/xcrun swiftc -swift-version 5 "$stage/update.swift" -o "$stage/update"
if [[ "${1:-}" == "--check" ]]; then
  mkdir "$stage/Applications"
  for name in Mirmir.app Mirmir2.app Mirmir-20261220-190000.app; do
    cp -R "$app" "$stage/Applications/$name"
  done
  mkdir "$stage/Applications/Mirmir-20261101-130000.app"
  "$stage/update" "$app" --check
  test -d "$stage/Applications/Mirmir.app"
  test -d "$stage/Applications/Mirmir-20261101-130000.app"
  test -d "$stage/retired-Mirmir2.app"
  test -d "$stage/retired-Mirmir-20261220-190000.app"
  /usr/bin/codesign --verify --strict --verbose=2 "$stage/Applications/Mirmir.app"
  echo 'Local upgrade and unrelated directory checks passed'
  exit 0
fi
"$stage/update" "$app"
/usr/bin/open "$HOME/Applications/Mirmir.app"
