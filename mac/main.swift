import AppKit
import UniformTypeIdentifiers
import WebKit
import CoreGraphics

final class PetView: WKWebView {
    override var acceptsFirstResponder: Bool { false }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func mouseDown(with event: NSEvent) { evaluateJavaScript("greet()", completionHandler: nil) }
    override func rightMouseDown(with event: NSEvent) { NSApp.terminate(nil) }
}
final class Desktop: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    private var panel: NSPanel!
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
        menu.addItem(withTitle: "Profil seç…", action: #selector(chooseProfile), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Mırmır’ı kapat", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        status.menu = menu
        panel = NSPanel(contentRect: NSRect(x: 0,y: 0,width: 220,height: 220), styleMask: [.borderless,.nonactivatingPanel], backing: .buffered, defer: false)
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
    @objc func callPet() { web.evaluateJavaScript("greet()", completionHandler: nil) }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        applyProfile()
        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 1.0/25.0, repeats: true) { [weak self] _ in self?.step() }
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
        if ticks % 8 == 0 { locateWindows(s) }
        ticks += 1
        let frame = s.visibleFrame
        let cursor = NSEvent.mouseLocation
        let box = panel.frame
        panel.ignoresMouseEvents = !box.insetBy(dx:box.width*0.18,dy:box.height*0.21).contains(cursor)
        let data:[String:Any] = ["w":frame.width,"h":frame.height,"pointer":cursor.x-frame.minX,"edges":edges]
        busy = true
        web.callAsyncJavaScript("desktop(data)", arguments:["data":data], in:nil, in:.page) { [weak self] _ in self?.busy = false }
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let s = screen, let v = message.body as? [NSNumber], v.count == 3 else {return}
        let work = s.visibleFrame
        let size = CGFloat(v[2].doubleValue)
        let x = work.minX + CGFloat(v[0].doubleValue)-size/2
        let y = work.minY + CGFloat(v[1].doubleValue)-size*0.22
        panel.setFrame(NSRect(x:x.rounded(),y:y.rounded(),width:size,height:size), display:false)
    }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let delegate = Desktop()
app.delegate = delegate
app.run()
