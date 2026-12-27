class MainViewController: CAPBridgeViewController {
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
