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

}

/// WKWebView asks for location again on every launch, on top of the iOS
/// permission. Routing navigator.geolocation through the native plugin leaves
/// only the iOS permission, which is asked once and remembered.
class MainViewController: CAPBridgeViewController {
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    /// The web view starts below the clock, as on Android: not every page of every site leaves room for it.
    override func viewDidLoad() {
        super.viewDidLoad()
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
