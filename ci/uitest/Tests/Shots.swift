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

    private func shot(_ name: String) {
        let png = XCUIScreen.main.screenshot().pngRepresentation
        XCTAssertNoThrow(try png.write(to: URL(fileURLWithPath: "\(out)/\(prefix)-\(name).png")))
        print("SHOT \(prefix)-\(name) windows=\(app.windows.count)")
        // The Duo has two screens; the script outside takes each of them too.
        if env["BOTH"] == "1" { host("screens \(prefix)-\(name)") }
    }

    /// Asks the script outside the simulator to do something, and waits until it has.
    private func host(_ command: String) {
        let path = "\(out)/.command"
        try? command.write(toFile: path, atomically: true, encoding: .utf8)
        for _ in 0..<60 where FileManager.default.fileExists(atPath: path) { wait(0.5) }
        XCTAssertFalse(FileManager.default.fileExists(atPath: path), "the script did not run \(command)")
    }

    private var agree: XCUIElement { app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'I agree'")).firstMatch }
    private var unlock: XCUIElement { app.buttons["Unlock / 解锁"] }

    /// The notice, then the sign-in page, upright and on its side.
    func testPictures() {
        let target = app
        XCUIDevice.shared.orientation = .portrait
        target.launch()
        XCTAssertTrue(agree.waitForExistence(timeout: 60), "no first-launch notice")
        wait(3)
        shot("notice")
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
        app.launch()
        wait(10)
        XCTAssertFalse(agree.exists, "the notice came back")
        shot("second-launch")
        app.terminate()
    }

    func testLock() {
        host("enroll")
        app.terminate()
        host("record")
        app.launch()
        XCTAssertTrue(unlock.waitForExistence(timeout: 20), "no lock on a cold start")
        wait(3)
        shot("lock-cold-start")
        host("nomatch")
        wait(3)
        shot("lock-wrong-face")
        XCTAssertTrue(unlock.exists, "a wrong face unlocked")
        host("stop-record")
        // The sheet after a wrong face offers Cancel; the cover's button asks again.
        let cancel = board.buttons["Cancel"]
        if cancel.waitForExistence(timeout: 3) { cancel.tap() }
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
        app.launch()
        let allow = alertButton(["Allow While Using App"])
        XCTAssertNotNil(allow, "no location question")
        shot("location-question")
        allow?.tap()
        wait(10)
        shot("location-result")
        app.terminate()
    }

    /// The same with Precise switched off: the app's own message in three languages, once.
    func testApproximateLocation() {
        app.launch()
        let allow = alertButton(["Allow While Using App"])
        XCTAssertNotNil(allow, "no location question")
        let precise = board.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Precise'")).firstMatch
        if precise.exists { precise.tap(); wait(2) } else { XCTFail("no Precise switch in the question") }
        shot("approximate-question")
        allow?.tap()
        wait(8)
        shot("approximate-message")
        app.terminate()
    }

    func testCamera() {
        app.launch()
        if let allow = alertButton(["Allow", "OK"]) {
            shot("camera-question")
            allow.tap()
        } else {
            XCTFail("no camera question")
        }
        wait(4)
        // WebKit can ask once more on the page's behalf.
        if let again = alertButton(["Allow"]) {
            shot("camera-question-web")
            again.tap()
            wait(4)
        }
        shot("camera-result")
        app.terminate()
    }

    /// ci/shell-test.html runs its next step on every launch.
    func testShellPages() {
        for step in ["download", "window", "print", "frame"] {
            app.launch()
            wait(9)
            shot("page-\(step)")
            app.terminate()
        }
    }
}
