// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  // shared/sync.mjs puts this app's notice, colours and picture here.
  var APP = {"version":1,"host":"erp.theconts.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/conts-erp.html","parts":[{"lang":"en","words":{"name":"English","title":"Before you start","intro":"Here is what it uses.","all":"Read everything","less":"Show less","privacy":"Privacy policy","agree":"I agree"},"rows":[["person","Your work account","Sign-in details, work records, email, and guest, unit owner and supplier contacts."],["card","Pay and personal details","Payslips, bank account, IC or passport numbers (guests' too), and leave reasons, medical too."],["camera","Camera and microphone","Clock-in selfie, photos and files of jobs, deliveries, receipts and documents, and videos with sound."],["pin","Location, only while the app is open","Field staff only, when you clock in or out with a selfie."],["ai","AI help","Some documents, messages and questions are processed by Anthropic in the United States."]],"staff":"This app is for company staff.","data":"It uses your sign-in details and work records, including guest, unit owner and supplier contacts and guests' identity card or passport numbers; email in the mail screen; payslips, identity card or passport numbers and bank account details; your leave applications and their reasons, which for medical leave can be health information; the camera and files, for your clock-in selfie and photos, videos and files of jobs, deliveries, receipts and documents; the microphone, for the sound when you record a video; and, for field staff (cleaners, technicians and renovation workers), your location when you clock in or out with a selfie. The app does not read your location when it is closed or in the background.","ai":"Some documents, messages and questions are processed by an AI service, Anthropic in the United States."},{"lang":"ms","words":{"name":"Melayu","title":"Sebelum anda bermula","intro":"Ini yang digunakan.","all":"Baca semuanya","less":"Ringkaskan","privacy":"Dasar privasi","agree":"Saya setuju"},"rows":[["person","Akaun kerja anda","Butiran log masuk, rekod kerja, e-mel, serta maklumat hubungan tetamu, pemilik unit dan pembekal."],["card","Gaji dan butiran peribadi","Slip gaji, akaun bank, nombor IC atau pasport (tetamu juga), dan sebab cuti, termasuk cuti sakit."],["camera","Kamera dan mikrofon","Swafoto daftar masuk, gambar dan fail kerja, penghantaran, resit dan dokumen, serta video dengan bunyi."],["pin","Lokasi, hanya semasa aplikasi dibuka","Kakitangan lapangan sahaja, apabila daftar masuk atau keluar dengan swafoto."],["ai","Bantuan AI","Sesetengah dokumen, mesej dan soalan diproses oleh Anthropic di Amerika Syarikat."]],"staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan tetamu, pemilik unit dan pembekal serta nombor kad pengenalan atau pasport tetamu; e-mel dalam skrin mel; slip gaji, nombor kad pengenalan atau pasport dan butiran akaun bank; permohonan cuti anda dan sebabnya, yang bagi cuti sakit boleh merupakan maklumat kesihatan; kamera dan fail, untuk swafoto daftar masuk serta gambar, video dan fail kerja, penghantaran, resit dan dokumen; mikrofon, untuk bunyi apabila anda merakam video; dan, bagi kakitangan lapangan (pekerja pembersihan, juruteknik dan pekerja pengubahsuaian), lokasi anda semasa daftar masuk atau keluar kerja dengan swafoto. Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.","ai":"Sesetengah dokumen, mesej dan soalan diproses oleh perkhidmatan AI, Anthropic di Amerika Syarikat."},{"lang":"zh-Hans","words":{"name":"中文","title":"开始之前","intro":"以下是应用会使用的资料。","all":"阅读全文","less":"收起","privacy":"隐私政策","agree":"同意"},"rows":[["person","您的工作账户","登录资料、工作记录、电子邮件，以及住客、单位业主和供应商的联系方式。"],["card","薪资和个人资料","工资单、银行账户、身份证或护照号码（包括住客的），以及请假原因（包括病假）。"],["camera","相机和麦克风","打卡自拍，工作、送货、收据和文件的照片和文件，以及有声视频。"],["pin","位置，仅在应用打开时","仅限外勤员工，自拍打卡上下班时。"],["ai","AI 协助","部分文件、信息和提问由美国的 Anthropic 处理。"]],"staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料和工作记录（包括住客、单位业主和供应商的联系方式，以及住客的身份证或护照号码）；邮件页面中的电子邮件；工资单、身份证或护照号码和银行账户资料；您的请假申请和原因（病假的原因可能属于健康信息）；相机和文件（打卡自拍，以及工作、送货、收据和文件的照片、视频和文件）；麦克风（录制视频时录音）；外勤员工（清洁人员、技术员和装修工人）打卡自拍上下班时，还会使用您的位置。应用关闭或在后台时不会读取您的位置。","ai":"部分文件、信息和提问会由美国的 AI 服务 Anthropic 处理。"}]};
  var COLORS = {"light":"--fill:#87612a;--on:#ffffff;--pale:#f5ecdf;--link:#87612a","dark":"--fill:#c8a46a;--on:#141413;--pale:#2e281d;--link:#c8a46a"};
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
