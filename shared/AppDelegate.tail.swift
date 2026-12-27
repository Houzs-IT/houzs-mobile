class MainViewController: CAPBridgeViewController {
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    /// The web view starts below the clock, as on Android: not every page of every site leaves room for it.
    override func viewDidLoad() {
        super.viewDidLoad()
        AppLock.shared.start()
        guard let web = bridge?.webView else { return }
        let root = UIView(frame: UIScreen.main.bounds)
        root.backgroundColor = UIColor(red: 0x16 / 255, green: 0x18 / 255, blue: 0x1c / 255, alpha: 1)
        view = root
        root.addSubview(web)
        web.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: root.safeAreaLayoutGuide.topAnchor),
            web.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: root.bottomAnchor)
        ])
    }

    override func capacitorDidLoad() {
        guard let webView = bridge?.webView else { return }
        webView.allowsBackForwardNavigationGestures = true
        bridge?.registerPluginInstance(ShellPlugin())
        for name in ["shell", "geolocation-shim"] {
            guard let url = Bundle.main.url(forResource: name, withExtension: "js", subdirectory: "public"),
                  let source = try? String(contentsOf: url, encoding: .utf8) else { continue }
            webView.configuration.userContentController.addUserScript(
                WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }
}

/// Printing, which an iPhone web view does not have.
@objc(ShellPlugin)
class ShellPlugin: CAPPlugin, CAPBridgedPlugin, WKNavigationDelegate {
    let identifier = "ShellPlugin"
    let jsName = "Shell"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "printPage", returnType: CAPPluginReturnPromise)]
    private var paper: WKWebView?
    private var title = "Document"

    @objc func printPage(_ call: CAPPluginCall) {
        let html = call.getString("html")
        let title = call.getString("title") ?? "Document"
        DispatchQueue.main.async {
            self.title = title
            if let html = html {
                let page = WKWebView(frame: CGRect(x: 0, y: 0, width: 794, height: 1123))
                page.navigationDelegate = self
                self.paper = page
                page.loadHTMLString(html, baseURL: self.bridge?.webView?.url)
            } else if let web = self.bridge?.webView {
                self.show(web)
            }
            call.resolve()
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        show(webView)
    }

    private func show(_ web: WKWebView) {
        let info = UIPrintInfo(dictionary: nil)
        info.jobName = title
        let sheet = UIPrintInteractionController.shared
        sheet.printInfo = info
        sheet.printFormatter = web.viewPrintFormatter()
        sheet.present(animated: true, completionHandler: nil)
    }
}

import LocalAuthentication

/// The phone's own unlock (Face ID, Touch ID or the passcode) when the app is opened, or comes back
/// after five minutes away. A phone with no passcode is never locked.
final class AppLock: NSObject {
    static let shared = AppLock()
    private let limit: TimeInterval = 5 * 60
    /// A window above everything, so that it also covers a picker, a share sheet or an alert.
    private var cover: UIWindow?
    private var leftAt: TimeInterval?
    private var askWhenActive = false
    private var context: LAContext?
    private var started = false

    private var appWindow: UIWindow? { UIApplication.shared.delegate?.window ?? nil }
    private var appName: String { Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String ?? "" }

    func start() {
        guard !started else { return }
        started = true
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(left), name: UIApplication.didEnterBackgroundNotification, object: nil)
        center.addObserver(self, selector: #selector(returning), name: UIApplication.willEnterForegroundNotification, object: nil)
        center.addObserver(self, selector: #selector(active), name: UIApplication.didBecomeActiveNotification, object: nil)

        // Nobody has signed in yet on the very first launch after install.
        let launched = UserDefaults.standard.bool(forKey: "appLockLaunched")
        UserDefaults.standard.set(true, forKey: "appLockLaunched")
        if launched { lock() }
    }

    /// Seconds since an arbitrary point. Unlike systemUptime it keeps counting while the phone sleeps.
    private func now() -> TimeInterval {
        var time = timespec()
        clock_gettime(CLOCK_MONOTONIC, &time)
        return TimeInterval(time.tv_sec)
    }

    private func secured() -> Bool {
        return LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)
    }

    @objc private func left() {
        context?.invalidate()
        context = nil
        if cover == nil { leftAt = now() }
    }

    @objc private func returning() {
        if cover != nil {
            if secured() { askWhenActive = true } else { unlock() }
        } else if let since = leftAt, now() - since >= limit {
            lock()
        }
        leftAt = nil
    }

    /// Asks once per return: closing the system prompt makes the app active again.
    @objc private func active() {
        guard cover != nil else { return }
        // A field focused by the page would put the keyboard over the cover.
        appWindow?.endEditing(true)
        cover?.makeKey()
        appWindow?.accessibilityElementsHidden = true
        if askWhenActive {
            askWhenActive = false
            ask()
        }
    }

    private func lock() {
        guard secured() else { return }
        askWhenActive = true
        guard cover == nil else { return }
        appWindow?.endEditing(true)
        appWindow?.accessibilityElementsHidden = true
        let screen = LockViewController()
        screen.name = appName
        screen.unlock = { [weak self] in self?.ask() }
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.windowLevel = .alert + 1
        window.rootViewController = screen
        window.makeKeyAndVisible()
        cover = window
    }

    private func ask() {
        guard cover != nil, context == nil else { return }
        let current = LAContext()
        context = current
        current.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Unlock \(appName)") { [weak self] success, error in
            DispatchQueue.main.async {
                guard let self = self, self.context === current else { return }
                self.context = nil
                if success || (error as? LAError)?.code == .passcodeNotSet { self.unlock() }
            }
        }
    }

    private func unlock() {
        askWhenActive = false
        appWindow?.accessibilityElementsHidden = false
        cover?.isHidden = true
        cover = nil
        appWindow?.makeKeyAndVisible()
    }
}

final class LockViewController: UIViewController {
    var name = ""
    var unlock: (() -> Void)?

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0x16 / 255, green: 0x18 / 255, blue: 0x1c / 255, alpha: 1)
        view.accessibilityViewIsModal = true

        let title = UILabel()
        title.text = name
        title.textColor = .white
        title.font = .preferredFont(forTextStyle: .title2)

        let button = UIButton(type: .system)
        button.setTitle("Unlock / 解锁", for: .normal)
        button.setTitleColor(.white, for: .normal)
        button.titleLabel?.font = .preferredFont(forTextStyle: .headline)
        button.backgroundColor = UIColor(red: 0x2c / 255, green: 0x30 / 255, blue: 0x38 / 255, alpha: 1)
        button.layer.cornerRadius = 8
        button.contentEdgeInsets = UIEdgeInsets(top: 14, left: 32, bottom: 14, right: 32)
        button.addTarget(self, action: #selector(tapped), for: .touchUpInside)

        let stack = UIStackView(arrangedSubviews: [title, button])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 32
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }

    @objc private func tapped() { unlock?() }
}
