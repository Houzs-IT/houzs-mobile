#!/bin/bash
# Run on the GitHub runner: ci/ios-shots.sh pictures|depth <app folder> <App.app>
set -uo pipefail
mode=$1 app=$2 built=$3
export SHOTS="$PWD/shots"
mkdir -p "$SHOTS"
id=$(node -p "require('./apps/$app/capacitor.config.json').appId")
name=$(node -p "require('./apps/$app/capacitor.config.json').appName")
failed=""
udid=""

# What the tests cannot do from inside the simulator.
serve() {
  while true; do
    if [ -f "$SHOTS/.command" ]; then
      read -r verb arg < "$SHOTS/.command" || true
      case "$verb" in
        open) xcrun simctl terminate "$udid" "$id" 2>/dev/null; xcrun simctl launch "$udid" "$id" ;;
        enroll) xcrun devicectl device settings biometrics --device "$udid" --enable -q ;;
        match) xcrun devicectl device simulate biometrics --device "$udid" --success -q ;;
        nomatch) xcrun devicectl device simulate biometrics --device "$udid" --failure -q ;;
        dark|light) xcrun simctl ui "$udid" appearance "$verb" ;;
        large) xcrun simctl ui "$udid" content_size accessibility-extra-extra-large ;;
        normal) xcrun simctl ui "$udid" content_size large ;;
        screens) for d in primary primary-1; do xcrun simctl io "$udid" screenshot --display="$d" "$SHOTS/$arg-display-$d.png" || true; done ;;
      esac
      echo "did $verb $arg"
      rm -f "$SHOTS/.command"
    fi
    sleep 0.3
  done
}

# run <test name> <prefix of its pictures>
run() {
  echo "== $2: $1"
  # On these runners the test tool now and then finds no process for an app that was just opened.
  # testNoticeOnce gives the same answer a second time, so it gets one more go.
  local retry=""
  [ "$1" != testNoticeOnce ] || retry="-retry-tests-on-failure -test-iterations 2"
  TEST_RUNNER_APP_ID="$id" TEST_RUNNER_APP_NAME="$name" TEST_RUNNER_SHOTS="$SHOTS" TEST_RUNNER_PREFIX="$2" TEST_RUNNER_BOTH="${BOTH:-}" \
    xcodebuild test-without-building $retry -project ci/uitest/Shots.xcodeproj -scheme Shots \
    -derivedDataPath "$RUNNER_TEMP/ui" -destination "id=$udid" -only-testing:"Shots/Shots/$1" > "$RUNNER_TEMP/test.log" 2>&1
  local status=$?
  grep -E '^SHOT |error:|XCTAssert|failed \(|passed \(' "$RUNNER_TEMP/test.log" | cut -c1-300
  [ $status -eq 0 ] || { failed="$failed $2:$1"; tail -25 "$RUNNER_TEMP/test.log"; }
}

device() {
  udid=$(xcrun simctl create "shots-$1" "com.apple.CoreSimulator.SimDeviceType.$1")
  xcrun simctl boot "$udid"
  perl -e 'alarm 300; exec @ARGV' xcrun simctl bootstatus "$udid" | tail -1
  serve & server=$!
}
done_with_device() {
  kill "$server"; wait "$server" 2>/dev/null
  xcrun simctl shutdown "$udid"; xcrun simctl delete "$udid"
}

brew list xcodegen >/dev/null 2>&1 || brew install xcodegen >/dev/null
(cd ci/uitest && xcodegen generate --quiet)
xcodebuild build-for-testing -project ci/uitest/Shots.xcodeproj -scheme Shots -derivedDataPath "$RUNNER_TEMP/ui" \
  -destination 'generic/platform=iOS Simulator' ARCHS=arm64 > "$RUNNER_TEMP/ui.log" 2>&1 || { grep -E 'error:' "$RUNNER_TEMP/ui.log" | head -20; exit 1; }

# A test build: the same app showing a page from ci/ in place of the live site.
page() {
  rm -rf "$RUNNER_TEMP/page.app"
  cp -R "$built" "$RUNNER_TEMP/page.app"
  cp "ci/$1.html" "$RUNNER_TEMP/page.app/public/index.html"
  node -e 'const f=process.argv[1],fs=require("fs"),c=JSON.parse(fs.readFileSync(f));delete c.server;fs.writeFileSync(f,JSON.stringify(c))' "$RUNNER_TEMP/page.app/capacitor.config.json"
  xcrun simctl uninstall "$udid" "$id"
  xcrun simctl privacy "$udid" reset all "$id"
  xcrun simctl install "$udid" "$RUNNER_TEMP/page.app"
}

# The download, window and print pages.
printing() {
  page shell-test; run testShellPages "$app-shell"
}

if [ "$mode" = pictures ]; then
  for short in iphone duo ipad; do
    BOTH=
    case $short in
      iphone) type=iPhone-18-Pro ;;
      duo) type=iPhone-Duo BOTH=1 ;;
      ipad) type=iPad-Pro-13-inch-M5-12GB ;;
    esac
    device "$type"
    xcrun simctl install "$udid" "$built"
    run testPictures "$app-$short"
    run testNoticeOnce "$app-$short"
    done_with_device
  done
else
  device iPhone-18-Pro
  xcrun simctl install "$udid" "$built"
  run testPictures "$app-real"
  run testNoticeOnce "$app-real"
  run testLock "$app-real"
  # A cold start filmed without the test tool in the way: what is on screen from the tap to the lock.
  xcrun simctl terminate "$udid" "$id" 2>/dev/null
  xcrun simctl io "$udid" recordVideo --codec=h264 -f "$RUNNER_TEMP/launch.mov" & recorder=$!
  sleep 5
  date +%T; xcrun simctl launch "$udid" "$id"
  sleep 15
  kill -INT "$recorder"; wait "$recorder"
  swift ci/frames.swift "$RUNNER_TEMP/launch.mov" "$SHOTS" && (cd "$SHOTS" && for f in frame-*.png; do mv "$f" "$app-launch-$f"; done)
  cp "$RUNNER_TEMP/launch.mov" "$SHOTS/$app-launch.mov"
  xcrun simctl terminate "$udid" "$id"
  xcrun devicectl device settings biometrics --device "$udid" --disable -q
  xcrun simctl location "$udid" set 3.0300,101.7600

  page geolocation-test; run testLocation "$app-precise"
  page geolocation-test; run testApproximateLocation "$app-approximate"
  page camera-test; run testCamera "$app-camera"
  printing
  done_with_device
fi

rm -f "$SHOTS/.command"
# A crash of the app leaves a report on the runner.
for report in "$HOME"/Library/Logs/DiagnosticReports/App-*.ips; do
  [ -f "$report" ] || continue
  cp "$report" "$SHOTS/"
  echo "== crash report: $(basename "$report")"
  grep -m12 -E '"(type|signal|indicator|reasons|symbol)"' "$report"
  failed="$failed crash"
done
[ -z "$failed" ] || { echo "::error::failed tests:$failed"; exit 1; }
