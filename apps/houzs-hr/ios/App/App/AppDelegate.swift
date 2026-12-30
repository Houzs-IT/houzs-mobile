import UIKit
import Capacitor
import WebKit

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Feel free to add additional processing here,
        // but if you want the App API to support tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {

        let config = UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }

}

/// WKWebView asks for location again on every launch, on top of the iOS
/// permission. Routing navigator.geolocation through the native plugin leaves
/// only the iOS permission, which is asked once and remembered.
class MainViewController: CAPBridgeViewController {
    /// The link that started the app, when one did.
    var link: URL?

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    /// The web view starts below the clock, as on Android: not every page of every site leaves room for it.
    /// The sides too: a closed iPhone Duo has its clock there, a phone held sideways its camera.
    override func viewDidLoad() {
        super.viewDidLoad()
        guard let web = bridge?.webView else { return }
        if let link = link { web.load(URLRequest(url: link)) }
        let root = UIView(frame: web.frame)
        root.backgroundColor = UIColor(red: 0x16 / 255, green: 0x18 / 255, blue: 0x1c / 255, alpha: 1)
        view = root
        root.addSubview(web)
        web.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: root.safeAreaLayoutGuide.topAnchor),
            web.leadingAnchor.constraint(equalTo: root.safeAreaLayoutGuide.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: root.safeAreaLayoutGuide.trailingAnchor),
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
class ShellPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "ShellPlugin"
    let jsName = "Shell"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "printPage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "consent", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "approximateLocation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise)
    ]
    private var paper: WKWebView?
    private var title = "Document"
    private static var cleared = false
    private static var toldApproximate = false
    private static let versions = URL(string: "https://houzs-it.github.io/houzs-mobile/app-version.json")!
    private static var file: String?

    /// The last download can be a payslip. It goes when the app starts again from nothing.
    override func load() {
        guard !ShellPlugin.cleared else { return }
        ShellPlugin.cleared = true
        if let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first {
            try? FileManager.default.removeItem(at: caches.appendingPathComponent("downloads"))
        }
    }

    /// The version of the first-launch notice that was agreed to; given a version, it is stored.
    @objc func consent(_ call: CAPPluginCall) {
        if let version = call.getInt("version") { UserDefaults.standard.set(version, forKey: "shellConsent") }
        call.resolve(["version": UserDefaults.standard.integer(forKey: "shellConsent")])
    }

    /// True once per launch when the person turned precise location off.
    @objc func approximateLocation(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let manager = CLLocationManager()
            let status = manager.authorizationStatus
            let allowed = status == .authorizedWhenInUse || status == .authorizedAlways
            let tell = allowed && manager.accuracyAuthorization == .reducedAccuracy && !ShellPlugin.toldApproximate
            if tell { ShellPlugin.toldApproximate = true }
            call.resolve(["tell": tell])
        }
    }


    /// The installed version and the text of the version file, asked for until it has answered once.
    /// No text when the file is missing, too big or cannot be reached.
    @objc func update(_ call: CAPPluginCall) {
        let current = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        DispatchQueue.main.async {
            if let file = ShellPlugin.file {
                call.resolve(["current": current, "file": file])
                return
            }
            let request = URLRequest(url: ShellPlugin.versions, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 5)
            URLSession(configuration: .ephemeral).dataTask(with: request) { data, response, _ in
                guard (response as? HTTPURLResponse)?.statusCode == 200, let data = data, data.count <= 4096,
                      let text = String(data: data, encoding: .utf8) else {
                    call.resolve(["current": current])
                    return
                }
                DispatchQueue.main.async { ShellPlugin.file = text }
                call.resolve(["current": current, "file": text])
            }.resume()
        }
    }

    @objc func printPage(_ call: CAPPluginCall) {
        let html = call.getString("html")
        let title = call.getString("title") ?? "Document"
        DispatchQueue.main.async {
            self.title = title
            if let html = html {
                self.paper?.removeFromSuperview()
                let shown = self.bridge?.webView
                let page = WKWebView(frame: shown?.frame ?? CGRect(x: 0, y: 0, width: 794, height: 1123))
                // Exactly under the visible page: a web view in no window, or off the screen, printed blank.
                if let web = shown { web.superview?.insertSubview(page, belowSubview: web) }
                self.paper = page
                // Only a web address can serve as the base: with the app's own scheme nothing loads.
                let address = shown?.url
                page.loadHTMLString(html, baseURL: address?.scheme?.hasPrefix("http") == true ? address : nil)
                self.showWhenLoaded(page, checksLeft: 50)
            } else if let web = self.bridge?.webView {
                self.show(web)
            }
            call.resolve()
        }
    }

    /// Looks every fifth of a second: the web view's "did finish" call never came for this page.
    private func showWhenLoaded(_ page: WKWebView, checksLeft: Int) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in
            guard let self = self, page === self.paper else { return }
            if page.isLoading && checksLeft > 0 {
                self.showWhenLoaded(page, checksLeft: checksLeft - 1)
            } else {
                page.evaluateJavaScript("document.readyState") { _, _ in
                    self.show(page)
                }
            }
        }
    }

    private func show(_ web: WKWebView) {
        let info = UIPrintInfo(dictionary: nil)
        info.jobName = title
        let sheet = UIPrintInteractionController.shared
        sheet.printInfo = info
        sheet.printFormatter = web.viewPrintFormatter()
        let done: UIPrintInteractionController.CompletionHandler = { [weak self] _, _, _ in
            if web === self?.paper {
                web.removeFromSuperview()
                self?.paper = nil
            }
        }
        // An iPad shows the print panel as a popover, which needs a place to point from.
        if UIDevice.current.userInterfaceIdiom == .pad, let view = bridge?.webView {
            sheet.present(from: CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1), in: view, animated: true, completionHandler: done)
        } else {
            sheet.present(animated: true, completionHandler: done)
        }
    }
}

import CoreLocation
import LocalAuthentication

/// The phone's own unlock (Face ID, Touch ID or the passcode) when the app is opened, or comes back
/// after five minutes away. A phone with no passcode is never locked.
final class AppLock: NSObject {
    static let shared = AppLock()
    private let limit: TimeInterval = 5 * 60
    /// A window above everything, so that it also covers a picker, a share sheet or an alert.
    private var cover: UIWindow?
    /// Hides the screen from the picture the recent-apps view takes. It asks for nothing.
    private var shade: UIWindow?
    private var leftAt: TimeInterval?
    private var askWhenActive = false
    private var context: LAContext?
    private var started = false
    /// The scene's window. The application itself has none once an app uses scenes.
    private weak var appWindow: UIWindow?
    private var appName: String { Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String ?? "" }

    /// Called with the window of each scene that connects. A system can drop the scene of an app in
    /// the background and connect a new one, and a cover that is up has to move to it.
    func guardWindow(_ window: UIWindow) {
        appWindow = window
        if let cover = cover {
            cover.windowScene = window.windowScene
            window.accessibilityElementsHidden = true
        }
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
        if cover == nil {
            leftAt = now()
            hide()
        }
    }

    private func hide() {
        guard shade == nil, secured(), let scene = appWindow?.windowScene else { return }
        let screen = UIViewController()
        screen.view.backgroundColor = UIColor(red: 0x16 / 255, green: 0x18 / 255, blue: 0x1c / 255, alpha: 1)
        let window = UIWindow(windowScene: scene)
        window.windowLevel = .alert + 1
        window.rootViewController = screen
        // Not key: a field being typed in keeps its keyboard for the return.
        window.isHidden = false
        shade = window
    }

    @objc private func returning() {
        if cover != nil {
            if secured() { askWhenActive = true } else { unlock() }
        } else if let since = leftAt, now() - since >= limit {
            lock()
        }
        leftAt = nil
        shade?.isHidden = true
        shade = nil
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
        guard secured(), let scene = appWindow?.windowScene else { return }
        askWhenActive = true
        guard cover == nil else { return }
        appWindow?.endEditing(true)
        appWindow?.accessibilityElementsHidden = true
        let screen = LockViewController()
        screen.name = appName
        screen.unlock = { [weak self] in self?.ask() }
        let window = UIWindow(windowScene: scene)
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

        var look = UIButton.Configuration.filled()
        look.title = "Unlock / 解锁"
        look.baseForegroundColor = .white
        look.baseBackgroundColor = UIColor(red: 0x2c / 255, green: 0x30 / 255, blue: 0x38 / 255, alpha: 1)
        look.background.cornerRadius = 8
        look.cornerStyle = .fixed
        look.contentInsets = NSDirectionalEdgeInsets(top: 14, leading: 32, bottom: 14, trailing: 32)
        look.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { incoming in
            var text = incoming
            text.font = UIFont.preferredFont(forTextStyle: .headline)
            return text
        }
        let button = UIButton(configuration: look)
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
