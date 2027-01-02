// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  // shared/sync.mjs puts this app's notice, colours and picture here.
  var APP = {"version":1,"host":"hrms.houzscentury.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/houzs-hr.html","parts":[{"lang":"en","words":{"name":"English","title":"Before you start","intro":"Here is what it uses.","all":"Read everything","less":"Show less","privacy":"Privacy policy","agree":"I agree"},"rows":[["person","Your work account","Sign-in details and your employment details."],["card","Pay and personal details","Payslips, bank account, IC or passport number, and medical papers you send in."],["camera","Camera and microphone","Clock-in selfie, claim receipts, leave documents and other files, and videos with sound."],["pin","Location, only while the app is open","When you clock in or out."],["ai","AI help","When authorised staff ask an AI assistant about records, those go to Anthropic in the United States."]],"staff":"This app is for company staff.","data":"It uses your sign-in details; your personal, employment and payroll details; health information such as medical certificates; the camera and files, for your clock-in selfie, claim receipts, leave documents and other attachments; the microphone, for the sound when you record a video; and your location when you clock in or out. The app does not read your location when it is closed or in the background.","ai":"When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to an AI service, Anthropic in the United States."},{"lang":"ms","words":{"name":"Melayu","title":"Sebelum anda bermula","intro":"Ini yang digunakan.","all":"Baca semuanya","less":"Ringkaskan","privacy":"Dasar privasi","agree":"Saya setuju"},"rows":[["person","Akaun kerja anda","Butiran log masuk dan butiran pekerjaan anda."],["card","Gaji dan butiran peribadi","Slip gaji, akaun bank, nombor IC atau pasport, dan dokumen perubatan yang anda hantar."],["camera","Kamera dan mikrofon","Swafoto daftar masuk, resit tuntutan, dokumen cuti dan fail lain, serta video dengan bunyi."],["pin","Lokasi, hanya semasa aplikasi dibuka","Apabila anda daftar masuk atau keluar kerja."],["ai","Bantuan AI","Apabila kakitangan yang diberi kuasa bertanya kepada AI tentang rekod, rekod itu dihantar kepada Anthropic di Amerika Syarikat."]],"staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk anda; butiran peribadi, pekerjaan dan gaji anda; maklumat kesihatan seperti sijil cuti sakit; kamera dan fail, untuk swafoto daftar masuk, resit tuntutan, dokumen cuti dan lampiran lain; mikrofon, untuk bunyi apabila anda merakam video; serta lokasi anda semasa daftar masuk atau keluar kerja. Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.","ai":"Apabila kakitangan yang diberi kuasa bertanya kepada pembantu AI tentang rekod syarikat, rekod yang diperlukan untuk menjawab dihantar kepada perkhidmatan AI, Anthropic di Amerika Syarikat."},{"lang":"zh-Hans","words":{"name":"中文","title":"开始之前","intro":"以下是应用会使用的资料。","all":"阅读全文","less":"收起","privacy":"隐私政策","agree":"同意"},"rows":[["person","您的工作账户","登录资料和您的雇佣资料。"],["card","薪资和个人资料","工资单、银行账户、身份证或护照号码，以及您提交的医疗文件。"],["camera","相机和麦克风","打卡自拍、报销收据、请假文件和其他文件，以及有声视频。"],["pin","位置，仅在应用打开时","上下班打卡时。"],["ai","AI 协助","获授权的员工向 AI 助手询问记录时，相关记录会发送给美国的 Anthropic。"]],"staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料；个人、雇佣和薪资资料；病假单等健康信息；相机和文件（打卡自拍、报销收据、请假文件和其他附件）；麦克风（录制视频时录音）；以及上下班打卡时的位置。应用关闭或在后台时不会读取您的位置。","ai":"当获授权的员工向 AI 助手询问公司记录时，回答所需的记录会发送给美国的 AI 服务 Anthropic。"}]};
  var COLORS = {"light":"--fill:#6e56c0;--on:#ffffff;--pale:#ece8f9;--link:#6e56c0","dark":"--fill:#7a63c9;--on:#ffffff;--pale:#282440;--link:#a897ec"};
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
