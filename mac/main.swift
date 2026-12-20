import AppKit
import UniformTypeIdentifiers
import WebKit
import CoreGraphics

final class PetPanel: NSPanel {
    var onClick: (() -> Void)?
    override func sendEvent(_ event: NSEvent) {
        if event.type == .leftMouseDown { onClick?(); return }
        if event.type == .rightMouseDown { NSApp.terminate(nil); return }
        super.sendEvent(event)
    }
}
final class PetView: WKWebView {
    override var acceptsFirstResponder: Bool { false }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func mouseDown(with event: NSEvent) { evaluateJavaScript("greet()", completionHandler: nil) }
    override func rightMouseDown(with event: NSEvent) { NSApp.terminate(nil) }
}
final class Desktop: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    private var panel: PetPanel!
    private var web: PetView!
    private var ready = false
    private var busy = false
    private var pending: Data?
    private var timer: Timer?
    private var edges = [[String: Any]]()
    private var ticks = 0
    private let status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    private var screen: NSScreen? { NSScreen.screens.first }

    func applicationDidFinishLaunching(_ note: Notification) {
        loadProfile()
        status.button?.title = "🐾"
        let menu = NSMenu()
        let choice = menu.addItem(withTitle: "Yanıma gel", action: #selector(callPet), keyEquivalent: "")
        choice.target = self
        menu.addItem(withTitle: "Köşende uyu", action: #selector(nap), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Profil seç…", action: #selector(chooseProfile), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Mırmır’ı kaldır…", action: #selector(removePet), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Mırmır’ı kapat", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        status.menu = menu
        panel = PetPanel(contentRect: NSRect(x: 0,y: 0,width: 220,height: 220), styleMask: [.borderless,.nonactivatingPanel], backing: .buffered, defer: false)
        panel.onClick = { [weak self] in self?.callPet() }
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.level = .floating
        panel.hidesOnDeactivate = false
        panel.collectionBehavior = [.canJoinAllSpaces,.fullScreenAuxiliary]
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "position")
        web = PetView(frame: panel.contentView!.bounds, configuration: config)
        web.setValue(false, forKey: "drawsBackground")
        web.navigationDelegate = self
        panel.contentView = web
        let root = Bundle.main.resourceURL!
        web.loadFileURL(root.appendingPathComponent("desktop.html"), allowingReadAccessTo: root)
        panel.orderFrontRegardless()
    }
    @objc func nap() { web.evaluateJavaScript("sleepNow()", completionHandler: nil) }
    @objc func removePet() {
        let url = Bundle.main.bundleURL
        let alert = NSAlert()
        alert.messageText = "Mırmır kaldırılsın mı?"
        alert.informativeText = "Bu uygulama Çöp Sepeti’ne taşınacak ve kayıtlı son profil silinecek. İndirilen dosyalar ve özgün fotoğraflar kalır."
        alert.addButton(withTitle: "Vazgeç")
        alert.addButton(withTitle: "Kaldır")
        guard alert.runModal() == .alertSecondButtonReturn else {return}
        do {
            try FileManager.default.trashItem(at: url, resultingItemURL: nil)
            UserDefaults.standard.removeObject(forKey:"lastPet")
            NSApp.terminate(nil)
        } catch {
            let message = NSAlert()
            message.messageText = "Otomatik kaldırma tamamlanamadı."
            message.informativeText = "Mırmır’ı kapatıp Finder’dan uygulamayı Çöp Sepeti’ne taşı. " + url.path
            message.runModal()
        }
    }
    @objc func callPet() { web.evaluateJavaScript("greet()", completionHandler: nil) }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        applyProfile()
        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 1.0/60.0, repeats: true) { [weak self] _ in self?.step() }
    }
    private func loadProfile() {
        let local = Bundle.main.resourceURL!.appendingPathComponent("profile.json")
        let sibling = Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("Mirmir.json")
        func readProfile(_ url: URL) -> Data? {
            guard let info = try? url.resourceValues(forKeys: [.fileSizeKey, .isRegularFileKey, .isSymbolicLinkKey]),
                  info.isRegularFile == true, info.isSymbolicLink != true,
                  let bytes = info.fileSize, bytes < 8000000,
                  let data = try? Data(contentsOf: url),
                  let obj = try? JSONSerialization.jsonObject(with: data) as? [String:Any],
                  let kind = obj["kind"] as? String, ["dog","cat"].contains(kind) else { return nil }
            return data
        }
        if let data = readProfile(local) ?? readProfile(sibling) {
            pending = data
            UserDefaults.standard.set(data, forKey:"lastPet")
        } else {
            pending = UserDefaults.standard.data(forKey:"lastPet")
        }
    }
    @objc func chooseProfile() {
        let panel = NSOpenPanel()
        panel.message = "Mac paketi ayırdıysa indirdiğin klasördeki Mirmir.json dosyasını seç."
        panel.allowedContentTypes = [.json]
        if panel.runModal() == .OK, let u = panel.url,
           let v = try? u.resourceValues(forKeys: [.fileSizeKey]), (v.fileSize ?? Int.max) <= 8000000,
           let data = try? Data(contentsOf: u), let obj = try? JSONSerialization.jsonObject(with:data) as? [String:Any],
           let kind = obj["kind"] as? String, ["dog","cat"].contains(kind) {
            pending = data
            UserDefaults.standard.set(data, forKey:"lastPet")
            applyProfile()
        }
    }
    private func applyProfile() {
        guard ready, let data = pending,
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String:Any] else {return}
        pending = nil
        web.callAsyncJavaScript("receive(profile)", arguments:["profile":obj], in:nil, in:.page, completionHandler:nil)
    }
    private func locateWindows(_ s:NSScreen) {
        edges.removeAll()
        guard let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly,.excludeDesktopElements],kCGNullWindowID) as? [[String:Any]] else {return}
        let work = s.visibleFrame
        for w in windows {
            guard (w[kCGWindowLayer as String] as? Int) == 0,
                  let id = w[kCGWindowNumber as String] as? Int,
                  let b = w[kCGWindowBounds as String] as? [String:CGFloat],
                  let top = b["Y"], let x = b["X"], let width = b["Width"],
                  width > 150, (b["Height"] ?? 0) > 90 else {continue}
            let y = s.frame.maxY - top - work.minY
            let l = max(0,x-work.minX), r = min(work.width,x+width-work.minX)
            if y > 0 && r-l > 140 {
                edges.append(["id":String(id),"l":l,"r":r,"y":y])
                if edges.count == 4 {break}
            }
        }
    }
    private func step() {
        guard !busy, let s = screen else {return}
        if ticks % 20 == 0 { locateWindows(s) }
        ticks += 1
        let frame = s.visibleFrame
        let cursor = NSEvent.mouseLocation

        let data:[String:Any] = ["w":frame.width,"h":frame.height,"pointer":cursor.x-frame.minX,"pointerY":cursor.y-frame.minY,"edges":edges]
        busy = true
        web.callAsyncJavaScript("desktop(data)", arguments:["data":data], in:nil, in:.page) { [weak self] _ in self?.busy = false }
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let s = screen, let v = message.body as? [NSNumber], v.count == 4 else {return}
        let work = s.visibleFrame
        let size = CGFloat(v[2].doubleValue)
        let x = work.minX + CGFloat(v[0].doubleValue)-size/2
        let y = work.minY + CGFloat(v[1].doubleValue)-size*0.22
        let frame = NSRect(x:x.rounded(),y:y.rounded(),width:size,height:size)
        let hit = v[3].boolValue
        if panel.ignoresMouseEvents == hit { panel.ignoresMouseEvents = !hit }
        if panel.frame != frame { panel.setFrame(frame, display:false) }
    }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let delegate = Desktop()
app.delegate = delegate
app.run()
