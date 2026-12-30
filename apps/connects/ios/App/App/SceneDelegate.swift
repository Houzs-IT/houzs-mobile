import UIKit
import Capacitor

/// The app's one window. Copied into each app by shared/sync.mjs.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        let window = UIWindow(windowScene: windowScene)
        self.window = window
        let main = MainViewController()
        // A link that started the app. It is loaded once the first page has been asked for.
        main.link = connectionOptions.userActivities.lazy.compactMap { self.own($0) }.first
        window.rootViewController = main
        window.makeKeyAndVisible()
        // In the same turn, so that the cover is there from the first frame.
        AppLock.shared.guardWindow(window)

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    /// A link tapped while the app is running. Anything that is not this app's own page is ignored.
    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        if let url = own(userActivity),
           let main = window?.rootViewController as? MainViewController {
            main.bridge?.webView?.load(URLRequest(url: url))
        }
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }

    private func own(_ activity: NSUserActivity) -> URL? {
        guard activity.activityType == NSUserActivityTypeBrowsingWeb, let url = activity.webpageURL,
              let file = Bundle.main.url(forResource: "links", withExtension: "json", subdirectory: "public"),
              let data = try? Data(contentsOf: file),
              let links = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let host = links["host"] as? String, let paths = links["paths"] as? [String] else { return nil }
        return shellLink(url.absoluteString, host: host, paths: paths)
    }
}

// links:begin (the same rules as shared/Links.java; ci/links.test.mjs runs both)
/// The address to load for a tapped link, or nil when the link is not one of this app's pages.
func shellLink(_ text: String, host: String, paths: [String]) -> URL? {
    guard text.count <= 4000, !text.contains("\\"),
          text.unicodeScalars.allSatisfy({ $0.value > 0x20 && $0.value < 0x7f }),
          let parts = URLComponents(string: text),
          parts.scheme?.lowercased() == "https",
          text.lowercased().hasPrefix("https://") else { return nil }
    // The whole authority, as written: no user name, no other port, no look-alike, nothing encoded.
    let authority = text.dropFirst(8).prefix { !"/?#".contains($0) }.lowercased()
    guard authority == host || authority == host + ":443" else { return nil }
    let path = parts.percentEncodedPath.isEmpty ? "/" : parts.percentEncodedPath
    let lower = path.lowercased()
    for hidden in ["//", "%2e", "%2f", "%5c", "%00"] where lower.contains(hidden) { return nil }
    let segments = path.split(separator: "/", omittingEmptySubsequences: false)
    guard !segments.contains("."), !segments.contains("..") else { return nil }
    guard paths.contains(where: { $0.isEmpty ? path == "/" : path == "/" + $0 || path.hasPrefix("/" + $0 + "/") }) else { return nil }
    var out = "https://" + host + path
    if let query = parts.percentEncodedQuery { out += "?" + query }
    if let fragment = parts.percentEncodedFragment { out += "#" + fragment }
    return URL(string: out)
}
// links:end
