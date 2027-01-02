// Runs in every page before the site's own code. A phone web view has no downloads, no second
// window and no print, so those three are sent to the phone instead. It also shows the first-launch
// notice and says when the location is only approximate. Copied into each app by shared/sync.mjs.
(function () {
  if (window.top !== window || window.__shell) return;
  // shared/sync.mjs puts this app's notice, colours and picture here.
  var APP = {"version":1,"host":"erp.hookka.com","privacy":"https://houzs-it.github.io/houzs-mobile/privacy/hookka-worker.html","parts":[{"lang":"en","words":{"name":"English","title":"Before you start","intro":"Here is what it uses.","all":"Read everything","less":"Show less","privacy":"Privacy policy","agree":"I agree"},"rows":[["person","Your work account","Sign-in details, phone number and work records."],["card","Pay and leave","Payslips with your bank account, leave and its reasons, medical leave too."],["camera","Camera","Clock-in selfie, photos of work problems and quality checks, job card QR codes."],["pin","Location, only while the app is open","When you clock in or out."],["ai","AI help","Company announcements may be translated by Anthropic in the United States."]],"staff":"This app is for company staff.","data":"It uses your sign-in details, phone number, work records and payslips with your bank account; your leave applications and their reasons, which for medical leave can be health information; the camera, for your clock-in selfie, photos of work problems and quality checks, and job card QR codes; and your location when you clock in or out. The app does not read your location when it is closed or in the background.","ai":"Company announcements may be translated by an AI service, Anthropic in the United States. When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to that service."},{"lang":"ms","words":{"name":"Melayu","title":"Sebelum anda bermula","intro":"Ini yang digunakan.","all":"Baca semuanya","less":"Ringkaskan","privacy":"Dasar privasi","agree":"Saya setuju"},"rows":[["person","Akaun kerja anda","Butiran log masuk, nombor telefon dan rekod kerja."],["card","Gaji dan cuti","Slip gaji berserta akaun bank, permohonan cuti dan sebabnya, termasuk cuti sakit."],["camera","Kamera","Swafoto daftar masuk, gambar masalah kerja dan pemeriksaan kualiti, kod QR kad kerja."],["pin","Lokasi, hanya semasa aplikasi dibuka","Apabila anda daftar masuk atau keluar kerja."],["ai","Bantuan AI","Pengumuman syarikat mungkin diterjemahkan oleh Anthropic di Amerika Syarikat."]],"staff":"Aplikasi ini untuk kakitangan syarikat.","data":"Ia menggunakan butiran log masuk, nombor telefon, rekod kerja dan slip gaji anda berserta akaun bank; permohonan cuti anda dan sebabnya, yang bagi cuti sakit boleh merupakan maklumat kesihatan; kamera, untuk swafoto daftar masuk, gambar masalah kerja dan pemeriksaan kualiti serta kod QR kad kerja; serta lokasi anda semasa daftar masuk atau keluar kerja. Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.","ai":"Pengumuman syarikat mungkin diterjemahkan oleh perkhidmatan AI, Anthropic di Amerika Syarikat. Apabila kakitangan yang diberi kuasa bertanya kepada pembantu AI tentang rekod syarikat, rekod yang diperlukan untuk menjawab dihantar kepada perkhidmatan itu."},{"lang":"zh-Hans","words":{"name":"中文","title":"开始之前","intro":"以下是应用会使用的资料。","all":"阅读全文","less":"收起","privacy":"隐私政策","agree":"同意"},"rows":[["person","您的工作账户","登录资料、电话号码和工作记录。"],["card","薪资和请假","包含银行账户的工资单、请假申请和原因（包括病假）。"],["camera","相机","打卡自拍、工作问题和质量检查照片、工卡二维码。"],["pin","位置，仅在应用打开时","上下班打卡时。"],["ai","AI 协助","公司公告可能由美国的 Anthropic 翻译。"]],"staff":"本应用仅供公司员工使用。","data":"本应用会使用您的登录资料、电话号码、工作记录以及包含银行账户的工资单；您的请假申请和原因（病假的原因可能属于健康信息）；相机（打卡自拍、工作问题和质量检查照片、扫描工卡二维码）；以及上下班打卡时的位置。应用关闭或在后台时不会读取您的位置。","ai":"公司公告可能由美国的 AI 服务 Anthropic 翻译。当获授权的员工向 AI 助手询问公司记录时，回答所需的记录会发送给该服务。"}]};
  var COLORS = {"light":"--fill:#6b5c32;--on:#ffffff;--pale:#f2ecdd;--link:#6b5c32","dark":"--fill:#c9a961;--on:#16140f;--pale:#2d281b;--link:#c9a961"};
  var MARK = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAACQCAYAAADnRuK4AAAACXBIWXMAAAsSAAALEgHS3X78AAAOr0lEQVR4nO2cB4xUVRfHF0TFLipiBRVUsGKN2AA1FgQL1RY7xN6BGDXBBkrsPbJIAAUFEXAhhGbF3iBS7L2BBRXEyt4vv/txXu48ZsaZvUR2Zv6/5GV357375r17/++cc889b6uqhBBCCCGEEEIIIYSoqqpyoqKpimV134BYvUhAIgoJSEQhAYkoJCARhQQkopCARBQSkIhCAhJRSEAiCglIRCEBiSgkIBGFBCSikIBEFBKQiEICElFIQCIKCUhEIQGJKCQgEYUEJKKQgEQUEpCIQgISUUhAIgoJSEQhAYkoJCARhQQkopCARBQSkIhCAhJRSEAiCglIRCEBiSgkIBGFBCSikIBEFBJQitraWvf333+7f/75J65nK4Qq/Z/o/4Ng/vrrL7d8+fLVPCSlRUULyKxNKJw///zTPf/88+6dd97x+0V+KlJAiAWhIBzjhx9+cGPGjHEXXHCB23DDDd2ee+7pfvzxx9V6naVASQoIy4DLKdZC0AbhhPHN3Llz3aBBg1zHjh3dBhtsQIe4NdZYwx144IHuu+++S75PlJGAigXB4KpMCFieKVOmuLPPPtu1atXKi4Zto402cqeeeqp76qmn3Jdffql4qNwEZAL45Zdf3KeffurdTvh5Litl+zn+vvvucwcffHBibdi22247N2DAAPf222+7ZcuW5TynKHEBWcxy4403usaNG7tzzz03Y7D5SXyTnknNmTPHXXLJJW7bbbd1DRo08BuX3r59e/foo4+677//PnFrtMVaaTZWhgIifoG+fft6AXTv3j3DRdmg83Px4sVu/Pjx7phjjnGNGjVKrM3mm2/uzjnnHPfqq69miMTEJ8tTAQK6+uqrvRh69uyZERD//vvvPii+7bbb3C677JKIZp111nH777+/u+WWW9xXX33ljzXXVpdgXJS4C+vXr58Xxmmnneb/ZrY0efJk16dPH7fZZptlxDYnn3yyD4p/++23DBcl4VSYgBj0X3/91f9+zTXXeIEcccQRbujQoe6www5za621VmJtmIITFL/xxht5p/CizAWUzhRbjHLGGWd4say//vquYcOGyRT89NNPd4899pj75ptvknPQFuEoKK4gAYULmhaf4KbuvPNOd+SRR/pMsbmp1q1bu+uvv94HxWahEAvCYVN8U0ECYuDTLgY3xPICCT9zU1gd3BZT8K+//joRiQlH8U0FCShbwm/p0qV+XQprQ0xjeZsmTZq4888/31sbC4qzZZpFmQsoW80Nv3/44Ydu4MCBbscdd0xcFDmctm3bujvuuMNbG2tvbWRtKkxADHgY0JIFnjFjhjvzzDPdxhtvnLgofnbo0MHV1NR4seVzc6LCLBACeO+999wDDzzglxPM2qy33no+4desWTP/N5lkQEDZlhfMkoUCM8J46N+wmR5bsa7QXHAx7WtzXLedK9850ll3I8xvFXPddh11teT/mYDsxsgUX3HFFRluaosttnA9evRwI0aMcJ988onP4/A5U3LIJpBVgQ18oZ+v6vbpdby6xnDFtqU///jjj1WS2vjPBGQdOnHixMRV7b333u66665zL774og+c4aeffnIHHHCA3//444/7z3Ld6M8//+xX0D/++OOVOpJ4iRmcxU1pwnNSukEVIq703XffTZZM8gnXHgi+77PPPnPPPvusb88Dkqt97YprW7JkiZs9e7a3wiEM6vvvv+9ee+01f29hG/vJUgz3hesPP6ff3nzzTbdgwQJ/nnBfSGi9mIhQ1cBiM9dtE5NixPifCSi8aFbTH3zwQX/x6YRfIQKywZs0aZLbcsst/ZqYfW6DRyZ66623djfccENGm7CDKO+4+OKL3W677eaXQBB2y5YtXadOnbwgcnWmXQ8Jy/POO8/tuuuuvj2zRNINxx13nHv55ZdXunZ7iKZPn+7bUMQWDij3u8022/hyE0Rp32/uBvr37+9npsOGDUvOy8IxlQnkx2666abke9PXbudAMJdffrk76KCD/HXssMMOvs9ff/31jOusVwIKCTPDYfzADfPktWvXriABjR492h+33377+b8ZDBZUgYFl34UXXpjsC89FuarFX1Qg0pF0qCUpyWwj0PD7wvZYNhM6M0VKYLluqzPadNNNvUUK25i4WZtbd911vVhssHDdxH+0veuuu1ayPnYNFLxxDElVA9fPZ9wDtdzpaw7vnz7jezme9Aj3aWGEPTR2nfVSQOETFQZu9jvFYoUKiFyR1fXY59ZRl156qd932WWXZXSgDRhPsnXctGnTfCEZrgV31q1bN7+PFf3QlbBZe5KbtmCL+8Oy4oaxqscee6zft88++yTuJByYp59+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";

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
