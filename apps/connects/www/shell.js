// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  // shared/sync.mjs puts this app's notice, colours and picture here.
  var APP = {"version":1,"host":"chat.houzscentury.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/connects.html","parts":[{"lang":"en","words":{"name":"English","title":"Before you start","intro":"Here is what it uses.","all":"Read everything","less":"Show less","privacy":"Privacy policy","agree":"I agree"},"rows":[["person","Your work account","Sign-in details, and your profile photo if you add one."],["eye","What colleagues can see","When you are online, when you were last seen and which page you are on."],["chat","Customer chats","Contacts, delivery addresses, conversations, attachments and payment slips."],["camera","Camera and microphone","Photos and files you attach, and voice messages you record."],["ai","AI help","Some documents, messages and questions are processed by Anthropic in the United States."]],"staff":"This app is for company staff.","data":"It uses your sign-in details; your profile photo if you add one; when you are online, when you were last seen and which page of the app you are on, which colleagues can see; the customer contacts and delivery addresses, conversations, attachments and payment slips you work on; the camera and files, to attach to a conversation; and the microphone, only while you record a voice message.","ai":"Some documents, messages and questions are processed by an AI service, Anthropic in the United States."},{"lang":"ms","words":{"name":"Melayu","title":"Sebelum anda bermula","intro":"Ini yang digunakan.","all":"Baca semuanya","less":"Ringkaskan","privacy":"Dasar privasi","agree":"Saya setuju"},"rows":[["person","Akaun kerja anda","Butiran log masuk, dan gambar profil jika anda menambahnya."],["eye","Yang boleh dilihat rakan sekerja","Bila anda dalam talian, bila kali terakhir anda dilihat dan halaman yang anda buka."],["chat","Sembang pelanggan","Maklumat hubungan, alamat penghantaran, perbualan, lampiran dan slip bayaran."],["camera","Kamera dan mikrofon","Gambar dan fail yang anda lampirkan, serta mesej suara yang anda rakam."],["ai","Bantuan AI","Sesetengah dokumen, mesej dan soalan diproses oleh Anthropic di Amerika Syarikat."]],"staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk anda; gambar profil anda jika anda menambahnya; bila anda dalam talian, bila kali terakhir anda dilihat dan halaman aplikasi yang anda buka, yang boleh dilihat oleh rakan sekerja; maklumat hubungan dan alamat penghantaran pelanggan, perbualan, lampiran dan slip bayaran yang anda uruskan; kamera dan fail, untuk dilampirkan pada perbualan; serta mikrofon, hanya semasa anda merakam mesej suara.","ai":"Sesetengah dokumen, mesej dan soalan diproses oleh perkhidmatan AI, Anthropic di Amerika Syarikat."},{"lang":"zh-Hans","words":{"name":"中文","title":"开始之前","intro":"以下是应用会使用的资料。","all":"阅读全文","less":"收起","privacy":"隐私政策","agree":"同意"},"rows":[["person","您的工作账户","登录资料，以及您添加的头像。"],["eye","同事可以看到","您是否在线、最后上线时间和您正在查看的页面。"],["chat","客户对话","联系方式、送货地址、对话、附件和付款单。"],["camera","相机和麦克风","您添加的照片和文件，以及您录制的语音信息。"],["ai","AI 协助","部分文件、信息和提问由美国的 Anthropic 处理。"]],"staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料；您添加的头像；您是否在线、最后上线时间和您正在查看的应用页面（同事可以看到）；您处理的客户联系方式和送货地址、对话、附件和付款单；相机和文件（添加到对话中）；以及麦克风（仅在您录制语音信息时）。","ai":"部分文件、信息和提问会由美国的 AI 服务 Anthropic 处理。"}]};
  var COLORS = {"light":"--fill:#1e6f80;--on:#ffffff;--pale:#e0f0f3;--link:#1e6f80","dark":"--fill:#2b93a8;--on:#0b1020;--pale:#142c33;--link:#3ba6bc"};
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
