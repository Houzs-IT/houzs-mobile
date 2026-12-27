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
