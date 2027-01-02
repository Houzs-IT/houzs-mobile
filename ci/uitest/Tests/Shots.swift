import XCTest

/// Drives one installed app. ci/ios-shots.sh passes APP_ID, SHOTS and PREFIX.
final class Shots: XCTestCase {
    private let env = ProcessInfo.processInfo.environment
    private var out: String { env["SHOTS"]! }
    private var prefix: String { env["PREFIX"] ?? "shot" }
    private var app: XCUIApplication { XCUIApplication(bundleIdentifier: env["APP_ID"]!) }
    private let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = true
    }

    private func wait(_ seconds: Double) { Thread.sleep(forTimeInterval: seconds) }

    /// countWindows is off where the page shows a message: asking the app anything then takes minutes.
    private func shot(_ name: String, countWindows: Bool = true) {
        let png = XCUIScreen.main.screenshot().pngRepresentation
        XCTAssertNoThrow(try png.write(to: URL(fileURLWithPath: "\(out)/\(prefix)-\(name).png")))
        let windows = countWindows ? " windows=\(app.state == .runningForeground ? app.windows.count : 0)" : ""
        print("SHOT \(prefix)-\(name)\(windows)")
        // The Duo has two screens; the script outside takes each of them too.
        if env["BOTH"] == "1" { host("screens \(prefix)-\(name)") }
    }

    /// Asks the script outside the simulator to do something, and waits until it has.
    private func host(_ command: String) {
        let path = "\(out)/.command"
        try? command.write(toFile: path, atomically: true, encoding: .utf8)
        // Five minutes: on a runner the two pictures of the Duo's screens have taken over two.
        for _ in 0..<600 where FileManager.default.fileExists(atPath: path) { wait(0.5) }
        XCTAssertFalse(FileManager.default.fileExists(atPath: path), "the script did not run \(command)")
    }

    /// Opens the app with simctl: XCUIApplication.launch() now and then failed here with
    /// "does not have a process ID".
    private func open() {
        // The script also ends the old one: the test tool could not, with a print panel up.
        host("open")
        wait(3)
        // Attaches the test tool to an app it did not start itself.
        app.activate()
    }

    private var agree: XCUIElement { app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'I agree'")).firstMatch }
    private var unlock: XCUIElement {
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Unlock with '")).firstMatch
    }

    /// The simulator counts as having a passcode, so every launch after the first is locked.
    private func passLock() {
        guard unlock.waitForExistence(timeout: 8) else { return }
        shot("lock")
        host("enroll")
        for _ in 0..<3 where unlock.exists {
            // A sheet asking for the passcode may be up; the cover's button asks again, now with a face.
            cancelSheet()
            if unlock.exists && unlock.isHittable { unlock.tap(); wait(2) }
            host("match")
            _ = unlock.waitForNonExistence(timeout: 8)
        }
        XCTAssertFalse(unlock.exists, "still locked")
    }

    private func cancelSheet() {
        for source in [app, board] {
            let cancel = source.buttons["Cancel"].firstMatch
            if cancel.exists && cancel.isHittable { cancel.tap(); wait(1) }
        }
    }

    /// A button that stays pressed is a toggle to the test tool, not a button.
    private func language(_ name: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == %@", name)).firstMatch
    }

    /// The notice, then the sign-in page, upright and on its side.
    func testPictures() {
        let target = app
        XCUIDevice.shared.orientation = .portrait
        target.launch()
        XCTAssertTrue(agree.waitForExistence(timeout: 60), "no first-launch notice")
        wait(3)
        shot("notice")
        language("Melayu").tap()
        app.webViews.buttons["Baca semuanya"].tap()
        wait(1)
        shot("notice-malay-full")
        app.webViews.buttons["Ringkaskan"].tap()
        language("English").tap()
        agree.tap()
        wait(8)
        XCTAssertFalse(agree.exists, "the notice stayed")
        shot("portrait")
        XCUIDevice.shared.orientation = .landscapeLeft
        wait(4)
        shot("landscape")
        XCUIDevice.shared.orientation = .portrait
        wait(2)
        XCTAssertEqual(target.state, .runningForeground)
        target.terminate()
    }

    /// Run after testPictures has agreed once.
    func testNoticeOnce() {
        open()
        passLock()
        wait(8)
        XCTAssertFalse(agree.exists, "the notice came back")
        shot("second-launch")
        app.terminate()
    }

    func testLock() {
        host("enroll")
        app.terminate()
        app.launch()
        XCTAssertTrue(unlock.waitForExistence(timeout: 20), "no lock on a cold start")
        wait(3)
        shot("lock-cold-start")
        host("nomatch")
        wait(3)
        shot("lock-wrong-face")
        XCTAssertTrue(unlock.exists, "a wrong face unlocked")
        // The sheet after a wrong face offers Cancel; the cover's button asks again.
        cancelSheet()
        shot("lock-cancelled")
        // Straight to the passcode, with no face asked for first.
        let passcode = app.buttons["Use passcode"].firstMatch
        XCTAssertTrue(passcode.waitForExistence(timeout: 5), "no passcode button")
        passcode.tap()
        wait(3)
        shot("lock-passcode")
        host("match")
        wait(3)
        XCTAssertTrue(unlock.exists, "a face answered the passcode question")
        cancelSheet()
        shot("lock-passcode-cancelled")
        if unlock.waitForExistence(timeout: 5) { unlock.tap() }
        wait(2)
        host("match")
        XCTAssertTrue(unlock.waitForNonExistence(timeout: 15), "the right face did not unlock")
        wait(3)
        shot("unlocked")

        XCUIDevice.shared.press(.home)
        wait(10)
        app.activate()
        wait(3)
        XCTAssertFalse(unlock.exists, "locked after ten seconds away")
        shot("back-after-10s")

        XCUIDevice.shared.press(.home)
        wait(310)
        app.activate()
        XCTAssertTrue(unlock.waitForExistence(timeout: 10), "not locked after five minutes away")
        shot("back-after-5min")
        // The same screen on a dark phone, held sideways, and with very large letters.
        host("dark")
        wait(3)
        shot("lock-dark")
        XCUIDevice.shared.orientation = .landscapeLeft
        wait(4)
        shot("lock-dark-sideways")
        XCUIDevice.shared.orientation = .portrait
        host("light")
        host("large")
        wait(4)
        shot("lock-large-letters")
        host("normal")
        wait(3)
        if unlock.isHittable { unlock.tap(); wait(2) }
        host("match")
        XCTAssertTrue(unlock.waitForNonExistence(timeout: 15), "the right face did not unlock the second time")
        app.terminate()
    }

    private func alertButton(_ labels: [String]) -> XCUIElement? {
        for _ in 0..<20 {
            for label in labels {
                for source in [board, app] where source.alerts.buttons[label].exists { return source.alerts.buttons[label] }
            }
            wait(1)
        }
        return nil
    }

    /// The location test page, with the system's own question answered here.
    func testLocation() {
        open()
        let allow = alertButton(["Allow While Using App"])
        XCTAssertNotNil(allow, "no location question")
        shot("location-question")
        allow?.tap()
        wait(10)
        shot("location-result")
        app.terminate()
    }

    /// Precise switched off in Settings (this simulator's question has no switch for it), then the
    /// app's own message, and its way to the settings.
    func testApproximateLocation() {
        open()
        let allow = alertButton(["Allow While Using App"])
        XCTAssertNotNil(allow, "no location question")
        allow?.tap()
        wait(5)
        app.terminate()

        let settings = XCUIApplication(bundleIdentifier: "com.apple.Preferences")
        settings.terminate()
        settings.launch()
        for label in ["Apps", env["APP_NAME"]!, "Location"] {
            let row = settings.staticTexts[label].firstMatch
            for _ in 0..<12 where !(row.exists && row.isHittable) { settings.swipeUp() }
            guard row.exists else {
                print(settings.debugDescription)
                return XCTFail("no \(label) in Settings")
            }
            row.tap()
            wait(2)
        }
        let precise = settings.switches["Precise Location"].firstMatch
        guard precise.waitForExistence(timeout: 10) else { return XCTFail("no Precise Location switch") }
        precise.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5)).tap()
        wait(2)
        shot("settings")
        settings.terminate()

        open()
        passLock()
        let ask = app.webViews.buttons["Run step"]
        XCTAssertTrue(ask.waitForExistence(timeout: 20), "no Run step button")
        ask.tap()
        wait(8)
        shot("message", countWindows: false)
        let open = app.webViews.buttons["Open phone settings"]
        XCTAssertTrue(open.exists, "no button to the settings")
        open.tap()
        wait(5)
        shot("message-settings", countWindows: false)
        XCTAssertEqual(settings.state, .runningForeground, "the settings did not open")
        app.terminate()
    }

    /// A simulator has no camera: WebKit gives a made-up one and may not ask at all.
    func testCamera() {
        open()
        if let allow = alertButton(["Allow", "OK"]) {
            shot("camera-question")
            allow.tap()
            wait(4)
        } else {
            print("SHOT note: no camera question on this simulator")
        }
        shot("camera-result")
        app.terminate()
    }

    /// ci/shell-test.html runs its next step on every launch.
    func testShellPages() {
        for step in ["download", "window", "print", "pageprint", "frame"] {
            open()
            passLock()
            // Started by hand, so that no step runs behind the lock.
            let run = app.webViews.buttons["Run step"]
            XCTAssertTrue(run.waitForExistence(timeout: 20), "no Run step button")
            run.tap()
            wait(15)
            shot("page-\(step)")
            if step == "window" {
                let print = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Print'")).firstMatch
                if print.exists { print.tap(); wait(12); shot("page-window-print-button") } else { XCTFail("no print button") }
            }
        }
    }
}
