// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  var APP = {"version":1,"host":"erp.houzscentury.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/houzs-erp.html","parts":[{"lang":"en","staff":"This app is for company staff.","data":"It uses your sign-in details and work records, including customer and supplier contacts; email in the mail screen; messages you write in project chats; payslips, identity card or passport numbers and bank account details; medical certificates and medical or dental claim receipts you submit; the camera, for clock-in selfies, delivery, service and document photos and videos and QR codes; the microphone, for the sound when you record a video; and your location when you clock in or out, when you arrive at a delivery stop, when you report a vehicle breakdown, while the clock-in screen is open, and about every 25 seconds during a delivery trip assigned to you while the app is open. The app does not read your location when it is closed or in the background.","ai":"Some documents, messages and questions are processed by an AI service, Anthropic in the United States."},{"lang":"ms","staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan pelanggan dan pembekal; e-mel dalam skrin mel; mesej yang anda tulis dalam sembang projek; slip gaji, nombor kad pengenalan atau pasport dan butiran akaun bank; sijil cuti sakit dan resit tuntutan perubatan atau pergigian yang anda hantar; kamera, untuk swafoto daftar masuk, gambar dan video penghantaran, servis dan dokumen serta kod QR; mikrofon, untuk bunyi apabila anda merakam video; dan lokasi anda semasa daftar masuk atau keluar kerja, apabila tiba di tempat penghantaran, apabila anda melaporkan kerosakan kenderaan, semasa skrin daftar masuk dibuka, dan kira-kira setiap 25 saat semasa perjalanan penghantaran yang ditugaskan kepada anda selagi aplikasi dibuka. Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.","ai":"Sesetengah dokumen, mesej dan soalan diproses oleh perkhidmatan AI, Anthropic di Amerika Syarikat."},{"lang":"zh-Hans","staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料和工作记录（包括客户和供应商的联系方式）；邮件页面中的电子邮件；您在项目聊天中写的信息；工资单、身份证或护照号码和银行账户资料；您提交的病假单和医疗或牙科报销收据；相机（打卡自拍，拍摄送货、服务和文件的照片和视频，扫描二维码）；麦克风（录制视频时录音）；以及您的位置：上下班打卡时、到达送货点时、报告车辆故障时、打卡页面打开时，以及在指派给您的送货行程中、应用打开时大约每 25 秒一次。应用关闭或在后台时不会读取您的位置。","ai":"部分文件、信息和提问会由美国的 AI 服务 Anthropic 处理。"}]}; // shared/sync.mjs puts this app's notice here.
  var UPDATE = {"app":"houzs-erp","package":"com.houzscentury.erp","host":"erp.houzscentury.com"}; // ...and here which app this is, for the update notice.

  // The sites offer "Add to Home Screen" unless they are already installed. Here they are.
  var media = window.matchMedia;
  window.matchMedia = function (q) { return media.call(window, /display-mode:\s*standalone/.test(q) ? "all" : q); };
  try { Object.defineProperty(navigator, "standalone", { value: true, configurable: true }); } catch (e) {}

  var blobs = Object.create(null);
  var create = URL.createObjectURL;
  var revoke = URL.revokeObjectURL;
  URL.createObjectURL = function (o) {
    var url = create.call(URL, o);
    if (o instanceof Blob) blobs[url] = o;
    return url;
  };
  URL.revokeObjectURL = function (url) {
    revoke.call(URL, url);
    delete blobs[url];
  };

  var EXT = {
    "application/pdf": "pdf", "text/csv": "csv", "text/html": "html", "text/plain": "txt", "application/json": "json", "application/zip": "zip",
    "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg", "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx", "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx", "application/vnd.ms-powerpoint": "ppt",
    "image/gif": "gif", "image/heic": "heic", "image/heif": "heif", "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/3gpp": "3gp"
  };
  function fileName(name, type) {
    name = String(name || "").replace(/[\\/:*?"<>|%#\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "").slice(-120) || "file";
    var ext = EXT[String(type || "").split(";")[0].toLowerCase()];
    return /\.[a-z0-9]{2,5}$/i.test(name) || !ext ? name : name + "." + ext;
  }
  function plugin(name) {
    var p = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name];
    if (!p) throw new Error(name + " is not in this app");
    return p;
  }
  function base64(blob) {
    return new Promise(function (ok, fail) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
      r.onerror = function () { fail(r.error); };
      r.readAsDataURL(blob);
    });
  }
  function tell() {
    alert("This file could not be opened. Please try again.\n文件打不开，请再试一次。");
  }

  function openFile(blob, name) {
    var file = fileName(name, blob.type);
    return base64(blob).then(function (data) {
      var fs = plugin("Filesystem");
      // Only the latest file is kept on the phone: these can be payslips.
      return fs.rmdir({ path: "downloads", directory: "CACHE", recursive: true }).catch(function () {}).then(function () {
        return fs.writeFile({ path: "downloads/" + file, data: data, directory: "CACHE", recursive: true });
      });
    }).then(function (saved) {
      return plugin("FileViewer").openDocumentFromLocalPath({ path: saved.uri }).catch(function () {
        return plugin("Share").share({ title: file, files: [saved.uri] }).catch(function (e) {
          if (!/cancel/i.test(String(e && e.message))) throw e;
        });
      });
    }).catch(tell);
  }
  // asWindow: the page asked for a window, so a web page that comes back is shown in one.
  function openUrl(url, name, asWindow) {
    if (blobs[url]) return openFile(blobs[url], name);
    var here = new URL(url, location.href);
    return fetch(here.href, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      var disposition = r.headers.get("content-disposition") || "";
      var given = /filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(disposition);
      // A file link may lead on to the storage address, whose last part is the real file name.
      var end = new URL(r.url || here.href);
      var fallback = end.protocol.indexOf("http") === 0 ? end.pathname.split("/").pop() : "";
      var found = name || (given && given[1]) || fallback;
      try { found = decodeURIComponent(found); } catch (e) {}
      return r.blob().then(function (b) {
        if (!asWindow || end.origin !== location.origin || !/^text\/html/i.test(b.type) || /^\s*attachment/i.test(disposition)) return openFile(b, found);
        return b.text().then(function (html) {
          var d = popup().document;
          d.open();
          d.write(html);
          d.close();
        });
      });
    }, function (e) {
      // The storage refused to be read by the page: open the file in place, as 1.0 did.
      if (!asWindow || here.protocol.indexOf("http") !== 0 || navigator.onLine === false) throw e;
      location.assign(here.href);
    }).catch(tell);
  }

  var popups = [];
  function closePopups() { popups.slice().forEach(function (close) { close(); }); }
  // The phone's own back button also closes a window opened here.
  window.addEventListener("popstate", closePopups);
  function popup() {
    var box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;flex-direction:column";
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;justify-content:space-between;gap:12px;padding:8px 12px;background:#16181c";
    var frame = document.createElement("iframe");
    frame.style.cssText = "flex:1;width:100%;border:0;background:#fff";
    function button(text, act) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.style.cssText = "font:600 15px sans-serif;color:#fff;background:#2c3038;border:0;border-radius:8px;padding:11px 16px";
      b.onclick = act;
      bar.appendChild(b);
    }
    function close() {
      box.remove();
      popups = popups.filter(function (c) { return c !== close; });
    }
    function print() {
      var d = frame.contentDocument;
      if (!d) return;
      plugin("Shell").printPage({ title: d.title || document.title, html: "<!doctype html>" + d.documentElement.outerHTML }).catch(tell);
    }
    function dress() {
      var w = frame.contentWindow;
      try { w.close = close; w.print = print; w.open = window.open; w.focus = function () {}; } catch (e) {}
    }
    button("Close / 关闭", close);
    button("Print, save / 打印保存", print);
    box.appendChild(bar);
    box.appendChild(frame);
    document.body.appendChild(box);
    popups.push(close);
    dress();
    frame.addEventListener("load", function () {
      dress();
      try {
        var d = frame.contentDocument;
        if (d.contentType === "application/pdf") { openUrl(d.location.href, d.title); close(); }
      } catch (e) {}
    });
    return frame.contentWindow;
  }

  /** The first-launch notice. Nothing under it can be touched or read until it is agreed to. */
  function consent() {
    if (!APP || location.protocol !== "https:" || location.hostname !== APP.host) return;
    // Kept twice: the page's storage answers at once, the phone's survives a site clearing its own.
    var KEY = "shellConsent";
    try { if (Number(localStorage.getItem(KEY)) >= APP.version) return; } catch (e) {}
    var host = document.createElement("shell-consent");
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block";
    var root = host.attachShadow({ mode: "open" });
    var blocked = [], focused = false, watch;
    function add(parent, tag, text, attrs) {
      var n = document.createElement(tag);
      if (text) n.textContent = text;
      for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
      parent.appendChild(n);
      return n;
    }
    add(root, "style", ".veil{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;display:flex;padding:12px;box-sizing:border-box;background:#16181c;font:16px/1.45 sans-serif}" +
      "@supports (font:-apple-system-body){.veil{font:-apple-system-body}}" +
      ".card{margin:auto;width:100%;max-width:480px;box-sizing:border-box;padding:18px;border-radius:12px;background:#fff;color:#1c1e22;text-align:left;overflow-wrap:break-word}" +
      "h1{margin:0 0 8px;font-size:1.15em;outline:0}section{margin:0 0 14px}p{margin:0 0 6px}a{display:block;padding:12px 0;color:#1d4ed8}" +
      "button{display:block;width:100%;min-height:48px;padding:12px;border:0;border-radius:10px;background:#16181c;color:#fff;font:inherit;font-weight:600}");
    var veil = add(root, "div", "", { "class": "veil" });
    var card = add(veil, "div", "", { "class": "card", role: "dialog", "aria-modal": "true", "aria-labelledby": "t" });
    var title = add(card, "h1", "Before you start / Sebelum anda bermula / 开始之前", { id: "t", tabindex: "-1" });
    APP.parts.forEach(function (part) {
      var s = add(card, "section", "", { lang: part.lang });
      add(s, "p", part.staff);
      add(s, "p", part.data);
      add(s, "p", part.ai);
    });
    // A host the app may not load, so a plain link opens in the phone's browser.
    add(card, "a", "Privacy policy / Dasar privasi / 隐私政策", { href: APP.privacy });
    var agree = add(card, "button", "I agree / Saya setuju / 同意", { type: "button" });

    function done() {
      if (watch) watch.disconnect();
      watch = null;
      host.remove();
      blocked.forEach(function (n) { n.inert = false; });
      blocked = [];
      try { localStorage.setItem(KEY, String(APP.version)); } catch (e) {}
    }
    function phone(args) {
      try { return plugin("Shell").consent(args); } catch (e) { return Promise.reject(e); }
    }
    // The site may draw late, or swap its whole body, so the notice and the block are put back.
    function hold() {
      var page = document.documentElement;
      if (!page) return;
      if (host.parentNode !== page) page.appendChild(host);
      Array.prototype.forEach.call(page.children, function (n) {
        if (n !== host && n.tagName !== "HEAD" && !n.inert) { n.inert = true; blocked.push(n); }
      });
      if (!focused) { focused = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); title.focus(); }
    }
    agree.addEventListener("click", function () {
      phone({ version: APP.version }).catch(function () {});
      done();
    });
    watch = new MutationObserver(hold);
    watch.observe(document, { childList: true, subtree: true });
    hold();
    // On Android this file can run before the bridge's own, so the phone is asked a moment later.
    setTimeout(function () {
      phone({}).then(function (r) { if (watch && r && r.version >= APP.version) done(); }, function () {});
    }, 0);
  }
  consent();

  // A newer version in the store: a small bar with the store's link, which can be closed. The page is
  // never covered or blocked, and whatever goes wrong on the way, nothing is shown.
  function newer(a, b) {
    var x = a.split("."), y = b.split(".");
    for (var i = 0; i < 4; i++) {
      var d = Number(x[i] || 0) - Number(y[i] || 0);
      if (d) return d > 0;
    }
    return false;
  }
  function notice(answer) {
    var VERSION = /^\d{1,6}(\.\d{1,6}){0,3}$/;
    var platform = window.Capacitor.getPlatform();
    var entry = JSON.parse(answer.file)[UPDATE.app][platform];
    var latest = entry && entry.version;
    if (typeof latest !== "string" || !VERSION.test(latest) || !VERSION.test(answer.current) || !newer(latest, answer.current)) return;
    // The link is only ever the store's: Android's is made here, the iPhone one has to be Apple's.
    var store = platform === "android" ? "https://play.google.com/store/apps/details?id=" + UPDATE.package : entry.url;
    if (platform !== "android" && !(typeof store === "string" && /^https:\/\/apps\.apple\.com\/[\w\/.?=&%-]+$/.test(store))) return;
    var KEY = "shellUpdateClosed";
    try { if (localStorage.getItem(KEY) === latest) return; } catch (e) {}
    var host = document.createElement("shell-update");
    host.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:2147483646;display:block";
    var root = host.attachShadow({ mode: "open" });
    function add(parent, tag, text, attrs) {
      var n = document.createElement(tag);
      if (text) n.textContent = text;
      for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
      parent.appendChild(n);
      return n;
    }
    add(root, "style", ".bar{display:flex;align-items:center;gap:10px;max-width:480px;margin:0 auto;padding:6px 6px 6px 12px;border-radius:10px;background:#16181c;color:#fff;font:14px/1.35 sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)}" +
      "span{flex:1}a{padding:10px 8px;color:#93c5fd;font-weight:600;text-align:center}" +
      "button{min-width:40px;min-height:40px;border:0;border-radius:8px;background:#2c3038;color:#fff;font:18px sans-serif}");
    var bar = add(root, "div", "", { "class": "bar", role: "status" });
    add(bar, "span", "Please update this app / Sila kemas kini aplikasi / 请更新应用");
    // A host the app may not load, so the phone opens the store.
    add(bar, "a", "Update / 更新", { href: store });
    add(bar, "button", "\u00d7", { type: "button", "aria-label": "Close / Tutup / 关闭" }).addEventListener("click", function () {
      host.remove();
      try { localStorage.setItem(KEY, latest); } catch (e) {}
    });
    document.documentElement.appendChild(host);
  }
  function update() {
    if (!UPDATE || location.protocol !== "https:" || location.hostname !== UPDATE.host) return;
    // A moment later than the notice above: on Android the bridge is not there yet.
    setTimeout(function () {
      try {
        plugin("Shell").update().then(function (answer) {
          try { notice(answer); } catch (e) {}
        }, function () {});
      } catch (e) {}
    }, 0);
  }
  update();

  // With only an approximate location a clock-in can look far from the work place. The phone
  // answers yes once per launch.
  function located() {
    try {
      plugin("Shell").approximateLocation().then(function (r) {
        if (!r || !r.tell) return;
        setTimeout(function () {
          alert("Only your approximate location is available. Turn on precise location for this app in your phone settings.\n" +
            "Hanya lokasi anggaran tersedia. Hidupkan lokasi tepat untuk aplikasi ini dalam tetapan telefon.\n" +
            "目前只能取得大概位置。请在手机设置里为本应用开启精确位置。");
        }, 0);
      }, function () {});
    } catch (e) {}
  }
  var geo = navigator.geolocation;
  ["getCurrentPosition", "watchPosition"].forEach(function (name) {
    var real = geo && geo[name];
    if (!real) return;
    var seen = false;
    Object.defineProperty(geo, name, {
      configurable: true,
      value: function (ok, fail, options) {
        if (typeof ok !== "function") return real.call(geo, ok, fail, options);
        return real.call(geo, function (p) {
          if (!seen || name !== "watchPosition") { seen = true; located(); }
          ok(p);
        }, function (e) {
          located();
          if (fail) fail(e);
        }, options);
      }
    });
  });

  function isFile(url) { return /^(blob|data):/i.test(url); }
  // An iPhone shows a PDF or picture in place of the app's screen, with no way back. On our sites
  // those are under /api/ or end like a file name. Android downloads them and the page stays.
  function takesScreen(url) {
    var u = new URL(url, location.href);
    var cap = window.Capacitor;
    return !!cap && !!cap.getPlatform && cap.getPlatform() === "ios" && u.origin === location.origin &&
      (/^\/api\//.test(u.pathname) || /\.(pdf|png|jpe?g|gif|webp|heic|svg|csv|txt|xlsx?|docx?|pptx?|zip|mp4|mov|m4a|mp3)$/i.test(u.pathname));
  }
  function handle() { return { closed: false, close: function () {}, focus: function () {}, print: function () {}, addEventListener: function () {} }; }
  var nativeOpen = window.open;
  window.open = function (url, target, features) {
    var to = url == null ? "" : String(url);
    if (!to || to === "about:blank") return popup();
    if (isFile(to) || takesScreen(to)) {
      openUrl(to, "", true);
      return handle();
    }
    // Outside this app the person is not signed in, so our own pages stay inside it.
    if (new URL(to, location.href).origin === location.origin) { location.assign(to); return window; }
    return nativeOpen.call(window, to, target, features);
  };
  window.print = function () { plugin("Shell").printPage({ title: document.title }).catch(tell); };

  function wanted(a) {
    if (!a || !a.href) return null;
    var saved = a.hasAttribute("download") || isFile(a.href);
    if (saved || (a.target === "_blank" && takesScreen(a.href))) {
      var url = a.href, blob = blobs[url], name = a.getAttribute("download");
      // The site may free the blob right after the click, so it is taken now.
      return function () { return blob ? openFile(blob, name) : openUrl(url, name, !saved); };
    }
    if (a.target === "_blank" && a.origin === location.origin) return function () { location.assign(a.href); };
    return null;
  }
  document.addEventListener("click", function (e) {
    var act = wanted(e.target && e.target.closest && e.target.closest("a[href]"));
    if (!act) return;
    var handled = e.defaultPrevented;
    e.preventDefault();
    e.preventDefault = function () { handled = true; };
    setTimeout(function () { if (!handled) act(); }, 0);
  }, true);
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var act = this.isConnected ? null : wanted(this);
    if (act) act(); else click.call(this);
  };

  // Android calls this when a page or frame leads to a file it cannot show.
  // The back button asks here first: a window opened here closes before the page goes back.
  function back() {
    var close = popups[popups.length - 1];
    if (close) close();
    return !!close;
  }
  window.__shell = { download: function (url, name) { closePopups(); openUrl(url, name); }, fileName: fileName, back: back, located: located };
})();
