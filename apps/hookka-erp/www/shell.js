// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  // shared/sync.mjs puts this app's notice, colours and picture here.
  var APP = {"version":1,"host":"erp.hookka.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/hookka-erp.html","parts":[{"lang":"en","words":{"name":"English","title":"Before you start","intro":"Here is what it uses.","all":"Read everything","less":"Show less","privacy":"Privacy policy","agree":"I agree"},"rows":[["person","Your work account","Sign-in details and work records, with customer and supplier contacts."],["mail","Email","Email in the mail screen."],["card","Pay and personal details","Pay records, IC or passport numbers and bank accounts your role allows."],["camera","Camera and microphone","QR codes, photos of quality issues, deliveries and supplier documents, and videos with sound."],["ai","AI help","Some documents, messages and questions are processed by Anthropic in the United States."]],"staff":"This app is for company staff.","data":"It uses your sign-in details and work records, including customer and supplier contacts; email in the mail screen; payroll records, identity card or passport numbers and bank account details your role allows; and the camera, to scan QR codes and take photos of quality issues, deliveries and supplier documents, with the microphone for the sound when you record a video.","ai":"Some documents, messages and questions are processed by an AI service, Anthropic in the United States."},{"lang":"ms","words":{"name":"Melayu","title":"Sebelum anda bermula","intro":"Ini yang digunakan.","all":"Baca semuanya","less":"Ringkaskan","privacy":"Dasar privasi","agree":"Saya setuju"},"rows":[["person","Akaun kerja anda","Butiran log masuk dan rekod kerja, termasuk maklumat hubungan pelanggan dan pembekal."],["mail","E-mel","E-mel dalam skrin mel."],["card","Gaji dan butiran peribadi","Rekod gaji, nombor IC atau pasport dan akaun bank yang dibenarkan oleh peranan anda."],["camera","Kamera dan mikrofon","Kod QR, gambar isu kualiti, penghantaran dan dokumen pembekal, serta video dengan bunyi."],["ai","Bantuan AI","Sesetengah dokumen, mesej dan soalan diproses oleh Anthropic di Amerika Syarikat."]],"staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan pelanggan dan pembekal; e-mel dalam skrin mel; rekod gaji, nombor kad pengenalan atau pasport dan butiran akaun bank yang dibenarkan oleh peranan anda; serta kamera, untuk mengimbas kod QR dan mengambil gambar isu kualiti, penghantaran dan dokumen pembekal, dengan mikrofon untuk bunyi apabila anda merakam video.","ai":"Sesetengah dokumen, mesej dan soalan diproses oleh perkhidmatan AI, Anthropic di Amerika Syarikat."},{"lang":"zh-Hans","words":{"name":"中文","title":"开始之前","intro":"以下是应用会使用的资料。","all":"阅读全文","less":"收起","privacy":"隐私政策","agree":"同意"},"rows":[["person","您的工作账户","登录资料和工作记录，包括客户和供应商的联系方式。"],["mail","电子邮件","邮件页面中的电子邮件。"],["card","薪资和个人资料","您的职务允许查看的薪资记录、身份证或护照号码和银行账户。"],["camera","相机和麦克风","二维码，质量问题、送货和供应商文件的照片，以及有声视频。"],["ai","AI 协助","部分文件、信息和提问由美国的 Anthropic 处理。"]],"staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料和工作记录（包括客户和供应商的联系方式）；邮件页面中的电子邮件；您的职务允许查看的薪资记录、身份证或护照号码和银行账户资料；以及相机（扫描二维码，拍摄质量问题、送货和供应商文件），录制视频时还会用麦克风录音。","ai":"部分文件、信息和提问会由美国的 AI 服务 Anthropic 处理。"}]};
  var COLORS = {"light":"--fill:#6b5c32;--on:#ffffff;--pale:#f2ecdd;--link:#6b5c32","dark":"--fill:#c9a961;--on:#16140f;--pale:#2d281b;--link:#c9a961"};
  var MARK = "data:image/png;base64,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";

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
    alert("This file could not be opened. Please try again.");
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
  // The screens drawn here have a shadow root each, so that the site's styles do not reach them.
  var BASE = ":host{" + (COLORS ? COLORS.light : "--fill:#16181c;--on:#fff;--pale:#e3e7e6;--link:#14181a") + ";color-scheme:light dark;--page:#f7f8f7;--card:#fff;--ink:#14181a;--soft:#566066;--line:#e3e7e6}" +
    "@media (prefers-color-scheme:dark){:host{" + (COLORS ? COLORS.dark : "--fill:#f4f5f6;--on:#14181a;--pale:#2c3138;--link:#f4f5f6") + ";--page:#16181c;--card:#1c1f24;--ink:#f4f5f6;--soft:#a9b0b8;--line:#2c3138}}" +
    "*{box-sizing:border-box}[hidden]{display:none!important}" +
    ".all{position:absolute;inset:0;color:var(--ink);font:16px/1.45 -apple-system,Roboto,sans-serif;text-align:left;overflow-wrap:break-word;-webkit-text-size-adjust:100%}" +
    "@supports (font:-apple-system-body){.all{font:-apple-system-body;line-height:1.4}}" +
    "button{margin:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer}a{color:var(--link)}" +
    "svg{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
    "h1{margin:0;line-height:1.2;letter-spacing:-.01em;outline:0}p{margin:0}" +
    ".big{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:12px 16px;border-radius:16px;background:var(--fill);color:var(--on);font-size:1.06em}" +
    ".pale{display:flex;align-items:center;justify-content:center;flex:none;background:var(--pale);color:var(--link)}";
  // Drawings 24 wide and high.
  var DRAWN = {
    person: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4.500 20.500c1-3.800 4-5.500 7.500-5.500s6.500 1.700 7.500 5.500",
    card: "M5.500 6h13a2.500 2.500 0 0 1 2.500 2.500v8a2.500 2.500 0 0 1-2.500 2.500h-13a2.500 2.500 0 0 1-2.500-2.500v-8a2.500 2.500 0 0 1 2.500-2.500zM3 10.500h18M7 15h4",
    camera: "M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.500 13a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0",
    pin: "M12 21.500s7-6.200 7-11.500a7 7 0 1 0-14 0c0 5.300 7 11.500 7 11.500zM9.500 10a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0",
    ai: "M12 3l1.900 5.100L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900zM19 16v4M17 18h4",
    mail: "M5 5.500h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM3.500 7l8.500 6.500L20.500 7",
    eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
    chat: "M5 4.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.500 4v-4H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM7.500 9h9M7.500 12.500h5.500",
    close: "M6 6l12 12M18 6L6 18",
    print: "M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3M7 14h10v7H7z"
  };
  function add(parent, tag, text, attrs) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }
  function draw(parent, name, size) {
    var SVG = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(SVG, "svg");
    var attrs = { viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true" };
    for (var k in attrs) svg.setAttribute(k, attrs[k]);
    var path = document.createElementNS(SVG, "path");
    path.setAttribute("d", DRAWN[name]);
    svg.appendChild(path);
    parent.appendChild(svg);
  }
  /** A layer over the whole page. */
  function layer(tag, css) {
    var host = document.createElement(tag);
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block";
    var root = host.attachShadow({ mode: "open" });
    add(root, "style", BASE + css);
    return { host: host, all: add(root, "div", "", { "class": "all" }) };
  }

  function popup() {
    var made = layer("shell-document", ".all{display:flex;flex-direction:column;background:#fff}" +
      ".bar{display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);align-items:center;gap:4px;padding:6px 8px;background:var(--card);border-bottom:1px solid var(--line)}" +
      ".bar button{display:flex;align-items:center;gap:8px;min-width:48px;min-height:48px;padding:0 12px;border-radius:14px}" +
      ".print{justify-self:end;color:var(--link)}.name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}" +
      "iframe{flex:1;min-height:0;width:100%;border:0;background:#fff}");
    var box = made.host;
    var bar = add(made.all, "div", "", { "class": "bar" });
    var shut = add(bar, "button", "", { type: "button", "aria-label": "Close" });
    draw(shut, "close", 24);
    var name = add(bar, "div", "Document", { "class": "name" });
    var paper = add(bar, "button", "", { type: "button", "class": "print" });
    draw(paper, "print", 21);
    add(paper, "span", "Print");
    var frame = add(made.all, "iframe", "", { title: "Document" });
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
      try { name.textContent = (frame.contentDocument.title || "").trim() || "Document"; } catch (e) {}
    }
    shut.onclick = close;
    paper.onclick = print;
    document.body.appendChild(box);
    popups.push(close);
    dress();
    // A page that writes here and never closes the document gives no load event.
    setTimeout(dress, 1000);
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
    var made = layer("shell-consent", ".all{display:flex;background:var(--page)}" +
      ".card{display:flex;flex-direction:column;width:100%;max-width:480px;margin:0 auto}" +
      ".read{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:20px 24px 8px;outline:0}" +
      ".top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}" +
      ".mark{width:52px;height:52px;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}" +
      // The launcher's picture has an empty edge.
      ".mark img{display:block;width:100%;height:100%;transform:scale(1.14)}" +
      ".tongues{display:flex;flex-wrap:wrap;gap:2px;padding:4px;border-radius:14px;background:var(--line)}" +
      ".tongues button{min-height:44px;padding:0 12px;border-radius:11px;color:var(--soft);font-size:.88em}" +
      ".tongues button[aria-pressed=true]{background:var(--card);color:var(--ink)}" +
      "h1{margin-bottom:4px;font-size:1.69em}.intro{margin-bottom:18px;color:var(--soft)}" +
      "ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:16px}" +
      ".rows li{display:flex;gap:14px}.rows .pale{width:40px;height:40px;border-radius:12px}.rows b{display:block;font-weight:600}" +
      ".rows li>div:last-child{flex:1;min-width:0}.rows p{color:var(--soft);font-size:.88em;line-height:1.4}" +
      ".full{display:flex;flex-direction:column;gap:12px}.full ul{gap:8px}.full li{padding-left:14px;border-left:3px solid var(--pale)}" +
      ".foot{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:24px;padding:4px 24px max(20px,env(safe-area-inset-bottom))}" +
      ".foot a,.more{min-height:44px;padding:12px 0;color:var(--link);font-size:.88em;line-height:20px;font-weight:600;text-decoration:none}" +
      // On a tablet a card in the middle.
      "@media (min-width:600px) and (min-height:600px){.card{max-height:min(860px,calc(100% - 48px));margin:auto;border-radius:26px;background:var(--card);box-shadow:0 0 0 1px var(--line);overflow:hidden}" +
      ".tongues button[aria-pressed=true]{background:var(--page)}.read{padding-top:28px}}" +
      // A phone held sideways: the links and the button share one line, and more is left to read in.
      "@media (max-width:359px){.tongues button{padding:0 8px}.top{gap:8px}}" +
      "@media (max-height:700px){.foot{border-top:1px solid var(--line)}}" +
      "@media (max-height:479px) and (min-width:480px){.card{max-width:760px}.read{padding-top:12px}.top{margin-bottom:10px}.foot{flex-wrap:nowrap;padding-top:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}.foot .big{flex:1;width:auto;min-height:48px;padding:8px 16px}}");
    var host = made.host;
    var blocked = [], focused = false, watch, full = false, now = 0;
    var card = add(made.all, "div", "", { "class": "card", role: "dialog", "aria-modal": "true", "aria-labelledby": "t" });
    // Scrolled with a keyboard too. The button below it never moves out of reach.
    var read = add(card, "div", "", { "class": "read", tabindex: "0" });
    var top = add(read, "div", "", { "class": "top" });
    var mark = add(top, "div", "", { "class": "mark" });
    if (MARK) add(mark, "img", "", { src: MARK, alt: "" }).addEventListener("error", function () { mark.hidden = true; });
    var tongues = add(top, "div", "", { "class": "tongues", role: "group", "aria-label": "Language" });
    var picks = APP.parts.map(function (part, i) {
      var b = add(tongues, "button", part.words.name, { type: "button", lang: part.lang });
      b.addEventListener("click", function () { now = i; show(); });
      return b;
    });
    var title = add(read, "h1", "", { id: "t", tabindex: "-1" });
    var intro = add(read, "p", "", { "class": "intro" });
    var body = add(read, "div", "", { id: "b" });
    var foot = add(card, "div", "", { "class": "foot" });
    var more = add(foot, "button", "", { type: "button", "class": "more", "aria-controls": "b" });
    more.addEventListener("click", function () { full = !full; show(); read.scrollTop = 0; });
    // A host the app may not load, so a plain link opens in the phone's browser.
    var privacy = add(foot, "a", "", { href: APP.privacy });
    var agree = add(foot, "button", "", { type: "button", "class": "big" });

    /** The short rows or the full text, in the language picked. */
    function show() {
      var part = APP.parts[now], words = part.words;
      card.setAttribute("lang", part.lang);
      picks.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === now)); });
      title.textContent = words.title;
      intro.textContent = part.staff + (/^zh/.test(part.lang) ? "" : " ") + words.intro;
      more.textContent = full ? words.less : words.all;
      more.setAttribute("aria-expanded", String(full));
      privacy.textContent = words.privacy;
      agree.textContent = words.agree;
      while (body.firstChild) body.removeChild(body.firstChild);
      if (full) {
        var text = add(body, "div", "", { "class": "full" });
        var list = add(text, "ul");
        // One line for each part of the sentence; nothing is left out.
        part.data.match(/[^;；]+[;；]?/g).forEach(function (piece) { add(list, "li", piece.trim()); });
        add(text, "p", part.ai);
        return;
      }
      var rows = add(body, "ul", "", { "class": "rows" });
      part.rows.forEach(function (row) {
        var li = add(rows, "li");
        draw(add(li, "div", "", { "class": "pale" }), row[0], 21);
        var what = add(li, "div");
        add(what, "b", row[1]);
        add(what, "p", row[2]);
      });
    }
    show();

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

  /** Says that the phone gives only a rough area, with a way to the app's page in the phone's settings. */
  function rough() {
    var made = layer("shell-location", ".all{display:flex;flex-direction:column;justify-content:flex-end;background:rgba(10,14,16,.55)}" +
      ".sheet{width:100%;max-width:480px;max-height:100%;overflow:auto;margin:0 auto;padding:12px 24px 0;border-radius:26px 26px 0 0;background:var(--card)}" +
      ".grip{width:40px;height:5px;margin:0 auto 20px;border-radius:3px;background:var(--soft);opacity:.45}.pale{width:56px;height:56px;border-radius:18px}" +
      "h1{margin:16px 0 6px;font-size:1.44em}p{margin-bottom:10px;color:var(--soft)}.do{position:sticky;bottom:0;margin-top:14px;padding:8px 0 max(20px,env(safe-area-inset-bottom));background:var(--card)}.later{width:100%;min-height:48px;color:var(--link)}" +
      "@media (min-width:600px) and (min-height:600px){.all{justify-content:center}.sheet{border-radius:26px;padding-top:28px}.grip{display:none}}" +
      "@media (max-height:479px){.grip{margin-bottom:8px}.pale{display:none}.do{margin-top:0;padding-bottom:max(8px,env(safe-area-inset-bottom))}}");
    var ios = window.Capacitor.getPlatform && window.Capacitor.getPlatform() === "ios";
    var sheet = add(made.all, "div", "", { "class": "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "t", lang: "en" });
    add(sheet, "div", "", { "class": "grip" });
    draw(add(sheet, "div", "", { "class": "pale" }), "pin", 28);
    var title = add(sheet, "h1", "Turn on precise location", { id: "t", tabindex: "-1" });
    add(sheet, "p", "Your phone only shares a rough area, so a clock-in can look far from your work place.");
    var how = add(sheet, "p", ios ? "In the settings, tap Location and turn on Precise Location." : "In the settings, tap Permissions, then Location, and turn on precise location.");
    // Always in reach, also with very large letters.
    var act = add(sheet, "div", "", { "class": "do" });
    var go = add(act, "button", "Open phone settings", { type: "button", "class": "big" });
    var later = add(act, "button", "Not now", { type: "button", "class": "later" });
    var before = document.activeElement, page = document.body, stopped = !page.inert;
    function close() {
      made.host.remove();
      popups = popups.filter(function (c) { return c !== close; });
      if (stopped) page.inert = false;
      if (before && before.focus) before.focus();
    }
    go.addEventListener("click", function () {
      new Promise(function (ok) { ok(plugin("Shell").openSettings()); }).then(close, function () {
        how.textContent = "Open your phone's settings, find this app under Apps, and turn on precise location.";
        go.hidden = true;
      });
    });
    later.addEventListener("click", close);
    made.all.addEventListener("click", function (e) { if (e.target === made.all) close(); });
    page.inert = true;
    document.documentElement.appendChild(made.host);
    popups.push(close);
    title.focus();
  }

  // With only an approximate location a clock-in can look far from the work place. The phone
  // answers yes once per launch.
  function located() {
    try {
      plugin("Shell").approximateLocation().then(function (r) {
        if (!r || !r.tell) return;
        setTimeout(rough, 0);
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
