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
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    /// The web view starts below the clock, as on Android: not every page of every site leaves room for it.
    /// The sides too: a closed iPhone Duo has its clock there, a phone held sideways its camera.
    override func viewDidLoad() {
        super.viewDidLoad()
        guard let web = bridge?.webView else { return }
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
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
    ]
    private var paper: WKWebView?
    private var title = "Document"
    private static var cleared = false
    private static var toldApproximate = false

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

    /// This app's own page in Settings.
    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let page = URL(string: UIApplication.openSettingsURLString) else { return call.reject("no settings page") }
            UIApplication.shared.open(page) { opened in
                if opened { call.resolve() } else { call.reject("no settings page") }
            }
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
    /// Wrong tries and closed prompts since the last unlock, said in one line under the name.
    private var told = ""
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
        // The colour of the unlock screen, which may come up in its place on the return.
        screen.view.backgroundColor = LockViewController.page
        let window = UIWindow(windowScene: scene)
        window.windowLevel = .alert + 1
        window.rootViewController = screen
        // Not key: a field being typed in keeps its keyboard for the return.
        window.isHidden = false
        shade = window
    }

    @objc private func returning() {
        if cover != nil {
            // Face ID may have been switched on or off in Settings.
            tell(told)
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
        screen.way = LockWay.here()
        screen.unlock = { [weak self] in self?.ask() }
        screen.unlockWithPasscode = { [weak self] in self?.ask(passcodeFirst: true) }
        let window = UIWindow(windowScene: scene)
        window.windowLevel = .alert + 1
        window.rootViewController = screen
        window.makeKeyAndVisible()
        cover = window
    }

    /// With passcodeFirst the phone goes straight to its passcode, which the other way also takes, one step later.
    private func ask(passcodeFirst: Bool = false) {
        guard cover != nil, context == nil else { return }
        let current = LAContext()
        context = current
        tell("")
        let answer: (Bool, Error?) -> Void = { [weak self] success, error in
            DispatchQueue.main.async {
                guard let self = self, self.context === current else { return }
                self.context = nil
                let code = (error as? LAError)?.code
                if success || code == .passcodeNotSet { self.unlock() } else { self.stillLocked(code) }
            }
        }
        if passcodeFirst, let rule = SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .devicePasscode, nil) {
            current.evaluateAccessControl(rule, operation: .useItem, localizedReason: "Unlock \(appName)", reply: answer)
        } else {
            current.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Unlock \(appName)", reply: answer)
        }
    }

    private func stillLocked(_ code: LAError.Code?) {
        if LockWay.tooManyTries() {
            tell("Too many tries. Use your \(UIDevice.current.model) passcode.")
        } else if code == .authenticationFailed {
            tell("That did not match. Try again.")
        } else if code != .systemCancel && code != .appCancel {
            tell("Still locked. Try again.")
        }
    }

    private func tell(_ text: String) {
        told = text
        (cover?.rootViewController as? LockViewController)?.say(text, way: LockWay.here())
    }

    private func unlock() {
        askWhenActive = false
        told = ""
        appWindow?.accessibilityElementsHidden = false
        cover?.isHidden = true
        cover = nil
        appWindow?.makeKeyAndVisible()
    }
}

/// What the button opens on this phone. It never names a sensor the phone does not have, or one the
/// person has not set up or has not allowed for this app.
enum LockWay {
    case face, touch, passcode

    static func here() -> LockWay {
        let context = LAContext()
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil) else { return .passcode }
        switch context.biometryType {
        case .faceID: return .face
        case .touchID: return .touch
        default: return .passcode
        }
    }

    static func tooManyTries() -> Bool {
        var error: NSError?
        let ready = LAContext().canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        return !ready && error?.code == LAError.Code.biometryLockout.rawValue
    }

    var words: String {
        switch self {
        case .face: return "Unlock with Face ID"
        case .touch: return "Unlock with Touch ID"
        case .passcode: return "Unlock with passcode"
        }
    }

    var symbol: String {
        switch self {
        case .face: return "faceid"
        case .touch: return "touchid"
        case .passcode: return "lock.fill"
        }
    }
}

/// The app's icon and name, one line of news, the large round button and the same in words.
final class LockViewController: UIViewController {
    /// Button, its words, the ring around the round one and the words below, on a light phone, then on a dark one.
    private static let BRAND: [Int] = [0x16695f, 0xffffff, 0xe2f0ed, 0x16695f, 0x1d7f73, 0xffffff, 0x17302d, 0x4db6a8] // sync.mjs puts in each app's own
    /// White, or the colour of the strip behind the clock.
    static let page = shade(0xffffff, 0x16181c)

    var name = ""
    var way = LockWay.passcode
    var unlock: (() -> Void)?
    var unlockWithPasscode: (() -> Void)?

    private static let quiet = "Locked to keep your work private"
    private let news = UILabel()
    private let round = RoundButton()
    private let button = UIButton(configuration: .filled())
    private let passcode = UIButton(configuration: .plain())
    private let parts = UIStackView()
    private let scroll = UIScrollView()
    private var tall: NSLayoutConstraint?
    private var narrow: NSLayoutConstraint?
    private var arranged: CGSize?

    /// A disc in a pale ring. VoiceOver skips it: it does the same as the button with words below it.
    private final class RoundButton: UIButton {
        let disc = UIView()
        let picture = UIImageView()
        private var wide: NSLayoutConstraint?
        override var isHighlighted: Bool { didSet { alpha = isHighlighted ? 0.7 : 1 } }

        func build() {
            isAccessibilityElement = false
            accessibilityElementsHidden = true
            picture.contentMode = .scaleAspectFit
            for part in [disc, picture] {
                part.isUserInteractionEnabled = false
                part.translatesAutoresizingMaskIntoConstraints = false
                addSubview(part)
                part.centerXAnchor.constraint(equalTo: centerXAnchor).isActive = true
                part.centerYAnchor.constraint(equalTo: centerYAnchor).isActive = true
                part.heightAnchor.constraint(equalTo: part.widthAnchor).isActive = true
            }
            disc.widthAnchor.constraint(equalTo: widthAnchor, multiplier: 112 / 156).isActive = true
            picture.widthAnchor.constraint(equalTo: widthAnchor, multiplier: 54 / 156).isActive = true
            heightAnchor.constraint(equalTo: widthAnchor).isActive = true
            wide = widthAnchor.constraint(equalToConstant: 156)
            wide?.isActive = true
        }

        func size(_ width: CGFloat) {
            wide?.constant = width
            layer.cornerRadius = width / 2
            disc.layer.cornerRadius = width * 56 / 156
        }
    }

    private static func shade(_ light: Int, _ dark: Int) -> UIColor {
        return UIColor { traits in
            let hex = traits.userInterfaceStyle == .dark ? dark : light
            return UIColor(red: CGFloat(hex >> 16 & 0xff) / 255, green: CGFloat(hex >> 8 & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
        }
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = LockViewController.page
        view.accessibilityViewIsModal = true

        let icon = UIImageView()
        if let url = Bundle.main.url(forResource: "icon", withExtension: "png", subdirectory: "public") {
            icon.image = UIImage(contentsOfFile: url.path)
        }
        icon.layer.cornerRadius = 18
        icon.layer.cornerCurve = .continuous
        icon.clipsToBounds = true
        // A hairline, because some of the icons are as white or as black as the page.
        let edge = UIView()
        edge.backgroundColor = LockViewController.shade(0xe3e7e6, 0x45474a)
        edge.layer.cornerRadius = 19
        edge.layer.cornerCurve = .continuous
        edge.addSubview(icon)
        icon.translatesAutoresizingMaskIntoConstraints = false

        let title = UILabel()
        title.text = name
        title.textColor = LockViewController.shade(0x14181a, 0xf4f5f6)
        title.font = UIFontMetrics(forTextStyle: .title2).scaledFont(for: .systemFont(ofSize: 26, weight: .bold))
        title.adjustsFontForContentSizeCategory = true
        title.numberOfLines = 0
        title.textAlignment = .center
        title.accessibilityTraits = .header

        news.textColor = LockViewController.shade(0x566066, 0xa9b0b8)
        news.font = .preferredFont(forTextStyle: .callout)
        news.adjustsFontForContentSizeCategory = true
        news.numberOfLines = 0
        news.textAlignment = .center

        round.build()
        round.backgroundColor = LockViewController.brand(2)
        round.disc.backgroundColor = LockViewController.brand(0)
        round.picture.tintColor = LockViewController.brand(1)
        round.addTarget(self, action: #selector(tapped), for: .touchUpInside)
        button.addTarget(self, action: #selector(tapped), for: .touchUpInside)
        passcode.addTarget(self, action: #selector(passcodeTapped), for: .touchUpInside)
        for still in [title, news, button, passcode] { still.setContentHuggingPriority(.required, for: .vertical) }
        say("", way: way)

        let head = UIStackView(arrangedSubviews: [edge, title, news])
        head.axis = .vertical
        head.alignment = .center
        head.spacing = 2
        head.setCustomSpacing(20, after: edge)
        // The room around the round button grows, so that nothing else moves when the news comes.
        let middle = UIView()
        middle.addSubview(round)
        round.translatesAutoresizingMaskIntoConstraints = false
        let foot = UIStackView(arrangedSubviews: [middle, button, passcode])
        foot.axis = .vertical
        foot.spacing = 6
        parts.addArrangedSubview(head)
        parts.addArrangedSubview(foot)
        parts.spacing = 12

        view.addSubview(scroll)
        scroll.addSubview(parts)
        scroll.translatesAutoresizingMaskIntoConstraints = false
        parts.translatesAutoresizingMaskIntoConstraints = false
        let safe = view.safeAreaLayoutGuide
        let room = scroll.contentLayoutGuide
        // Very large letters on a small phone need more room than there is, so it scrolls.
        let tall = parts.heightAnchor.constraint(greaterThanOrEqualTo: safe.heightAnchor, constant: -48)
        let narrow = foot.widthAnchor.constraint(equalToConstant: 360)
        narrow.priority = .defaultHigh
        self.tall = tall
        self.narrow = narrow
        NSLayoutConstraint.activate([
            edge.widthAnchor.constraint(equalToConstant: 78),
            edge.heightAnchor.constraint(equalToConstant: 78),
            icon.topAnchor.constraint(equalTo: edge.topAnchor, constant: 1),
            icon.bottomAnchor.constraint(equalTo: edge.bottomAnchor, constant: -1),
            icon.leadingAnchor.constraint(equalTo: edge.leadingAnchor, constant: 1),
            icon.trailingAnchor.constraint(equalTo: edge.trailingAnchor, constant: -1),
            round.centerXAnchor.constraint(equalTo: middle.centerXAnchor),
            round.centerYAnchor.constraint(equalTo: middle.centerYAnchor),
            middle.heightAnchor.constraint(greaterThanOrEqualTo: round.heightAnchor, constant: 24),
            button.heightAnchor.constraint(greaterThanOrEqualToConstant: 54),
            passcode.heightAnchor.constraint(greaterThanOrEqualToConstant: 48),
            foot.widthAnchor.constraint(lessThanOrEqualTo: parts.widthAnchor),
            tall,
            scroll.topAnchor.constraint(equalTo: safe.topAnchor),
            scroll.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            scroll.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            scroll.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            parts.topAnchor.constraint(equalTo: room.topAnchor),
            parts.bottomAnchor.constraint(equalTo: room.bottomAnchor),
            parts.leadingAnchor.constraint(equalTo: room.leadingAnchor, constant: 24),
            parts.trailingAnchor.constraint(equalTo: room.trailingAnchor, constant: -24),
            parts.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, constant: -48)
        ])
        arrange(view.bounds.size)
    }

    override func viewWillLayoutSubviews() {
        super.viewWillLayoutSubviews()
        arrange(view.bounds.size)
    }

    /// One under the other, or side by side on a phone held sideways. On a tablet all stays together.
    private func arrange(_ size: CGSize) {
        guard size != arranged else { return }
        arranged = size
        let side = size.width > size.height && size.height < 480
        let large = min(size.width, size.height) >= 600
        let above: CGFloat = large ? max(24, (size.height - 560) / 2) : side ? 8 : size.height < 700 ? 20 : 44
        let below: CGFloat = large ? above : side ? 8 : 10
        scroll.contentInset = UIEdgeInsets(top: above, left: 0, bottom: below, right: 0)
        tall?.constant = -(above + below)
        round.size(side ? 104 : size.height < 700 ? 124 : 156)
        narrow?.isActive = !side
        parts.axis = side ? .horizontal : .vertical
        parts.alignment = .center
        parts.distribution = side ? .fillEqually : .fill
    }

    private static func brand(_ which: Int) -> UIColor { return shade(BRAND[which], BRAND[which + 4]) }

    func say(_ text: String, way: LockWay) {
        self.way = way
        guard isViewLoaded else { return }
        if !text.isEmpty && text != news.text { UIAccessibility.post(notification: .announcement, argument: text) }
        news.text = text.isEmpty ? LockViewController.quiet : text
        round.picture.image = UIImage(systemName: way.symbol, withConfiguration: UIImage.SymbolConfiguration(pointSize: 54, weight: .light))
        // Where the button itself already opens the passcode there is nothing else to offer.
        passcode.isHidden = way == .passcode

        var look = UIButton.Configuration.filled()
        look.title = way.words
        look.baseForegroundColor = LockViewController.brand(1)
        look.baseBackgroundColor = LockViewController.brand(0)
        look.background.cornerRadius = 16
        look.cornerStyle = .fixed
        look.contentInsets = NSDirectionalEdgeInsets(top: 12, leading: 16, bottom: 12, trailing: 16)
        look.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { incoming in
            var text = incoming
            text.font = UIFont.preferredFont(forTextStyle: .headline)
            return text
        }
        button.configuration = look

        var plain = UIButton.Configuration.plain()
        plain.title = "Use passcode"
        plain.baseForegroundColor = LockViewController.brand(3)
        plain.titleTextAttributesTransformer = look.titleTextAttributesTransformer
        passcode.configuration = plain
    }

    @objc private func tapped() { unlock?() }
    @objc private func passcodeTapped() { unlockWithPasscode?() }
}
