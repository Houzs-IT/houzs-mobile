(function () {
  var cap = window.Capacitor;
  var native = cap && cap.getPlatform && cap.getPlatform() === "ios" && cap.Plugins && cap.Plugins.Geolocation;
  if (!native || !navigator.geolocation) return;

  function failure(code, message) {
    return { code: code, message: message || "Location unavailable", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 };
  }
  function fromNative(e) {
    return failure(/000[378]$/.test(String((e && e.code) || "")) ? 1 : 2, e && e.message);
  }
  // The browser starts the timeout only after the person answers the permission question.
  function permitted() {
    return native.checkPermissions().then(function (p) {
      return p.location === "prompt" || p.location === "prompt-with-rationale" ? native.requestPermissions() : p;
    }).then(function (p) {
      if (p.location !== "granted" && p.coarseLocation !== "granted") throw failure(1, "Location permission denied");
    }, function (e) { throw fromNative(e); });
  }

  // shell.js tells the person when the location is only approximate.
  function located() {
    if (window.__shell && window.__shell.located) window.__shell.located();
  }

  var next = 1;
  var watches = {};
  var shim = {
    getCurrentPosition: function (ok, fail, o) {
      o = o || {};
      var done = false;
      function end(fn, value) { if (!done) { done = true; if (fn) fn(value); } }
      permitted().then(function () {
        // The iOS plugin has no timeout of its own and can wait forever indoors.
        if (isFinite(o.timeout)) setTimeout(function () { end(fail, failure(3, "Timed out waiting for location")); }, o.timeout);
        native.getCurrentPosition({ enableHighAccuracy: !!o.enableHighAccuracy, maximumAge: o.maximumAge || 0 })
          .then(function (p) { located(); end(ok, p); }, function (e) { located(); end(fail, fromNative(e)); });
      }, function (e) { end(fail, e); });
    },
    watchPosition: function (ok, fail, o) {
      o = o || {};
      var id = next++;
      watches[id] = permitted().then(function () {
        if (!watches[id]) return null;
        var seen = false;
        return native.watchPosition({ enableHighAccuracy: !!o.enableHighAccuracy }, function (p, e) {
          if (!watches[id]) return;
          if (!seen) { seen = true; located(); }
          if (e || !p) { if (fail) fail(fromNative(e)); } else ok(p);
        });
      }).catch(function (e) { if (watches[id] && fail) fail(e); return null; });
      return id;
    },
    clearWatch: function (id) {
      var w = watches[id];
      delete watches[id];
      if (w) w.then(function (nativeId) { if (nativeId) return native.clearWatch({ id: nativeId }); }).catch(function () {});
    }
  };
  Object.keys(shim).forEach(function (k) {
    Object.defineProperty(navigator.geolocation, k, { value: shim[k], configurable: true });
  });
})();
