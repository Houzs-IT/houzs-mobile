// The first-launch notice of each app. The facts are the ones in docs/privacy.mjs: when one changes,
// change both. Raise VERSION when the text changes enough that people must agree again.
export const VERSION = 1;

const STAFF = { en: "This app is for company staff.", ms: "Aplikasi ini untuk kakitangan syarikat.", zh: "本应用仅供公司员工使用。" };
const AI = {
  en: "Some documents, messages and questions are processed by an AI service, Anthropic in the United States.",
  ms: "Sesetengah dokumen, mesej dan soalan diproses oleh perkhidmatan AI, Anthropic di Amerika Syarikat.",
  zh: "部分文件、信息和提问会由美国的 AI 服务 Anthropic 处理。",
};
// Houzs HR and Hookka Worker use little AI, so they say only what their privacy page says.
const ASKED = {
  en: "When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to ",
  ms: "Apabila kakitangan yang diberi kuasa bertanya kepada pembantu AI tentang rekod syarikat, rekod yang diperlukan untuk menjawab dihantar kepada ",
  zh: "当获授权的员工向 AI 助手询问公司记录时，回答所需的记录会发送给",
};
const CLOSED = {
  en: " The app does not read your location when it is closed or in the background.",
  ms: " Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.",
  zh: "应用关闭或在后台时不会读取您的位置。",
};
const TRIP = {
  en: "about every 25 seconds during a delivery trip assigned to you while the app is open",
  ms: "kira-kira setiap 25 saat semasa perjalanan penghantaran yang ditugaskan kepada anda selagi aplikasi dibuka",
  zh: "以及在指派给您的送货行程中、应用打开时大约每 25 秒一次",
};

// The short rows of the first page: [picture, name, what]. The full text below them is opened in place.
// Each row only shortens what the full text or the app's privacy page says.
const OPEN_ONLY = { en: "Location, only while the app is open", ms: "Lokasi, hanya semasa aplikasi dibuka", zh: "位置，仅在应用打开时" };
const ACCOUNT = { en: "Your work account", ms: "Akaun kerja anda", zh: "您的工作账户" };
const PERSONAL = { en: "Pay and personal details", ms: "Gaji dan butiran peribadi", zh: "薪资和个人资料" };
const FILMS = { en: "Camera and microphone", ms: "Kamera dan mikrofon", zh: "相机和麦克风" };
const AI_ROW = {
  en: ["ai", "AI help", "Some documents, messages and questions are processed by Anthropic in the United States."],
  ms: ["ai", "Bantuan AI", "Sesetengah dokumen, mesej dan soalan diproses oleh Anthropic di Amerika Syarikat."],
  zh: ["ai", "AI 协助", "部分文件、信息和提问由美国的 Anthropic 处理。"],
};
const ROWS = {
  "hookka-worker": {
    en: [
      ["person", ACCOUNT.en, "Sign-in details, phone number and work records."],
      ["card", "Pay and leave", "Payslips with your bank account, leave and its reasons, medical leave too."],
      ["camera", "Camera", "Clock-in selfie, photos of work problems and quality checks, job card QR codes."],
      ["pin", OPEN_ONLY.en, "When you clock in or out."],
      ["ai", "AI help", "Company announcements may be translated by Anthropic in the United States."],
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk, nombor telefon dan rekod kerja."],
      ["card", "Gaji dan cuti", "Slip gaji berserta akaun bank, permohonan cuti dan sebabnya, termasuk cuti sakit."],
      ["camera", "Kamera", "Swafoto daftar masuk, gambar masalah kerja dan pemeriksaan kualiti, kod QR kad kerja."],
      ["pin", OPEN_ONLY.ms, "Apabila anda daftar masuk atau keluar kerja."],
      ["ai", "Bantuan AI", "Pengumuman syarikat mungkin diterjemahkan oleh Anthropic di Amerika Syarikat."],
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料、电话号码和工作记录。"],
      ["card", "薪资和请假", "包含银行账户的工资单、请假申请和原因（包括病假）。"],
      ["camera", "相机", "打卡自拍、工作问题和质量检查照片、工卡二维码。"],
      ["pin", OPEN_ONLY.zh, "上下班打卡时。"],
      ["ai", "AI 协助", "公司公告可能由美国的 Anthropic 翻译。"],
    ],
  },
  "hookka-erp": {
    en: [
      ["person", ACCOUNT.en, "Sign-in details and work records, with customer and supplier contacts."],
      ["mail", "Email", "Email in the mail screen."],
      ["card", PERSONAL.en, "Pay records, IC or passport numbers and bank accounts your role allows."],
      ["camera", FILMS.en, "QR codes, photos of quality issues, deliveries and supplier documents, and videos with sound."],
      AI_ROW.en,
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk dan rekod kerja, termasuk maklumat hubungan pelanggan dan pembekal."],
      ["mail", "E-mel", "E-mel dalam skrin mel."],
      ["card", PERSONAL.ms, "Rekod gaji, nombor IC atau pasport dan akaun bank yang dibenarkan oleh peranan anda."],
      ["camera", FILMS.ms, "Kod QR, gambar isu kualiti, penghantaran dan dokumen pembekal, serta video dengan bunyi."],
      AI_ROW.ms,
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料和工作记录，包括客户和供应商的联系方式。"],
      ["mail", "电子邮件", "邮件页面中的电子邮件。"],
      ["card", PERSONAL.zh, "您的职务允许查看的薪资记录、身份证或护照号码和银行账户。"],
      ["camera", FILMS.zh, "二维码，质量问题、送货和供应商文件的照片，以及有声视频。"],
      AI_ROW.zh,
    ],
  },
  "houzs-erp": {
    en: [
      ["person", ACCOUNT.en, "Sign-in details, work records, contacts, email and the messages you write."],
      ["card", PERSONAL.en, "Payslips, IC or passport number, bank account and medical papers you send in."],
      ["camera", FILMS.en, "Clock-in selfies, delivery, service and document photos, QR codes, and videos with sound."],
      ["pin", OPEN_ONLY.en, "When you clock in or out, arrive at a stop or report a breakdown, and during a delivery trip."],
      AI_ROW.en,
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk, rekod kerja, maklumat hubungan, e-mel dan mesej yang anda tulis."],
      ["card", PERSONAL.ms, "Slip gaji, nombor IC atau pasport, akaun bank dan dokumen perubatan yang anda hantar."],
      ["camera", FILMS.ms, "Swafoto daftar masuk, gambar penghantaran, servis dan dokumen, kod QR, serta video dengan bunyi."],
      ["pin", OPEN_ONLY.ms, "Apabila daftar masuk atau keluar, tiba di hentian atau melaporkan kerosakan, dan semasa penghantaran."],
      AI_ROW.ms,
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料、工作记录、联系方式、电子邮件和您写的信息。"],
      ["card", PERSONAL.zh, "工资单、身份证或护照号码、银行账户和您提交的医疗文件。"],
      ["camera", FILMS.zh, "打卡自拍，送货、服务和文件照片，二维码，以及有声视频。"],
      ["pin", OPEN_ONLY.zh, "上下班打卡、到达送货点或报告车辆故障时，以及送货行程中。"],
      AI_ROW.zh,
    ],
  },
  "conts-erp": {
    en: [
      ["person", ACCOUNT.en, "Sign-in details, work records, email, and guest, unit owner and supplier contacts."],
      ["card", PERSONAL.en, "Payslips, bank account, IC or passport numbers (guests' too), and leave reasons, medical too."],
      ["camera", FILMS.en, "Clock-in selfie, photos and files of jobs, deliveries, receipts and documents, and videos with sound."],
      ["pin", OPEN_ONLY.en, "Field staff only, when you clock in or out with a selfie."],
      AI_ROW.en,
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk, rekod kerja, e-mel, serta maklumat hubungan tetamu, pemilik unit dan pembekal."],
      ["card", PERSONAL.ms, "Slip gaji, akaun bank, nombor IC atau pasport (tetamu juga), dan sebab cuti, termasuk cuti sakit."],
      ["camera", FILMS.ms, "Swafoto daftar masuk, gambar dan fail kerja, penghantaran, resit dan dokumen, serta video dengan bunyi."],
      ["pin", OPEN_ONLY.ms, "Kakitangan lapangan sahaja, apabila daftar masuk atau keluar dengan swafoto."],
      AI_ROW.ms,
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料、工作记录、电子邮件，以及住客、单位业主和供应商的联系方式。"],
      ["card", PERSONAL.zh, "工资单、银行账户、身份证或护照号码（包括住客的），以及请假原因（包括病假）。"],
      ["camera", FILMS.zh, "打卡自拍，工作、送货、收据和文件的照片和文件，以及有声视频。"],
      ["pin", OPEN_ONLY.zh, "仅限外勤员工，自拍打卡上下班时。"],
      AI_ROW.zh,
    ],
  },
  "houzs-hr": {
    en: [
      ["person", ACCOUNT.en, "Sign-in details and your employment details."],
      ["card", PERSONAL.en, "Payslips, bank account, IC or passport number, and medical papers you send in."],
      ["camera", FILMS.en, "Clock-in selfie, claim receipts, leave documents and other files, and videos with sound."],
      ["pin", OPEN_ONLY.en, "When you clock in or out."],
      ["ai", "AI help", "When authorised staff ask an AI assistant about records, those go to Anthropic in the United States."],
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk dan butiran pekerjaan anda."],
      ["card", PERSONAL.ms, "Slip gaji, akaun bank, nombor IC atau pasport, dan dokumen perubatan yang anda hantar."],
      ["camera", FILMS.ms, "Swafoto daftar masuk, resit tuntutan, dokumen cuti dan fail lain, serta video dengan bunyi."],
      ["pin", OPEN_ONLY.ms, "Apabila anda daftar masuk atau keluar kerja."],
      ["ai", "Bantuan AI", "Apabila kakitangan yang diberi kuasa bertanya kepada AI tentang rekod, rekod itu dihantar kepada Anthropic di Amerika Syarikat."],
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料和您的雇佣资料。"],
      ["card", PERSONAL.zh, "工资单、银行账户、身份证或护照号码，以及您提交的医疗文件。"],
      ["camera", FILMS.zh, "打卡自拍、报销收据、请假文件和其他文件，以及有声视频。"],
      ["pin", OPEN_ONLY.zh, "上下班打卡时。"],
      ["ai", "AI 协助", "获授权的员工向 AI 助手询问记录时，相关记录会发送给美国的 Anthropic。"],
    ],
  },
  connects: {
    en: [
      ["person", ACCOUNT.en, "Sign-in details, and your profile photo if you add one."],
      ["eye", "What colleagues can see", "When you are online, when you were last seen and which page you are on."],
      ["chat", "Customer chats", "Contacts, delivery addresses, conversations, attachments and payment slips."],
      ["camera", FILMS.en, "Photos and files you attach, and voice messages you record."],
      AI_ROW.en,
    ],
    ms: [
      ["person", ACCOUNT.ms, "Butiran log masuk, dan gambar profil jika anda menambahnya."],
      ["eye", "Yang boleh dilihat rakan sekerja", "Bila anda dalam talian, bila kali terakhir anda dilihat dan halaman yang anda buka."],
      ["chat", "Sembang pelanggan", "Maklumat hubungan, alamat penghantaran, perbualan, lampiran dan slip bayaran."],
      ["camera", FILMS.ms, "Gambar dan fail yang anda lampirkan, serta mesej suara yang anda rakam."],
      AI_ROW.ms,
    ],
    zh: [
      ["person", ACCOUNT.zh, "登录资料，以及您添加的头像。"],
      ["eye", "同事可以看到", "您是否在线、最后上线时间和您正在查看的页面。"],
      ["chat", "客户对话", "联系方式、送货地址、对话、附件和付款单。"],
      ["camera", FILMS.zh, "您添加的照片和文件，以及您录制的语音信息。"],
      AI_ROW.zh,
    ],
  },
};
const WORDS = {
  en: { name: "English", title: "Before you start", intro: "Here is what it uses.", all: "Read everything", less: "Show less", privacy: "Privacy policy", agree: "I agree" },
  ms: { name: "Melayu", title: "Sebelum anda bermula", intro: "Ini yang digunakan.", all: "Baca semuanya", less: "Ringkaskan", privacy: "Dasar privasi", agree: "Saya setuju" },
  zh: { name: "中文", title: "开始之前", intro: "以下是应用会使用的资料。", all: "阅读全文", less: "收起", privacy: "隐私政策", agree: "同意" },
};

const APPS = {
  "hookka-worker": {
    data: {
      en: "It uses your sign-in details, phone number, work records and payslips with your bank account; your leave applications and their reasons, which for medical leave can be health information; the camera, for your clock-in selfie, photos of work problems and quality checks, and job card QR codes; and your location when you clock in or out." + CLOSED.en,
      ms: "Ia menggunakan butiran log masuk, nombor telefon, rekod kerja dan slip gaji anda berserta akaun bank; permohonan cuti anda dan sebabnya, yang bagi cuti sakit boleh merupakan maklumat kesihatan; kamera, untuk swafoto daftar masuk, gambar masalah kerja dan pemeriksaan kualiti serta kod QR kad kerja; serta lokasi anda semasa daftar masuk atau keluar kerja." + CLOSED.ms,
      zh: "本应用会使用您的登录资料、电话号码、工作记录以及包含银行账户的工资单；您的请假申请和原因（病假的原因可能属于健康信息）；相机（打卡自拍、工作问题和质量检查照片、扫描工卡二维码）；以及上下班打卡时的位置。" + CLOSED.zh,
    },
    ai: {
      en: "Company announcements may be translated by an AI service, Anthropic in the United States. " + ASKED.en + "that service.",
      ms: "Pengumuman syarikat mungkin diterjemahkan oleh perkhidmatan AI, Anthropic di Amerika Syarikat. " + ASKED.ms + "perkhidmatan itu.",
      zh: "公司公告可能由美国的 AI 服务 Anthropic 翻译。" + ASKED.zh + "该服务。",
    },
  },
  "hookka-erp": {
    data: {
      en: "It uses your sign-in details and work records, including customer and supplier contacts; email in the mail screen; payroll records, identity card or passport numbers and bank account details your role allows; and the camera, to scan QR codes and take photos of quality issues, deliveries and supplier documents, with the microphone for the sound when you record a video.",
      ms: "Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan pelanggan dan pembekal; e-mel dalam skrin mel; rekod gaji, nombor kad pengenalan atau pasport dan butiran akaun bank yang dibenarkan oleh peranan anda; serta kamera, untuk mengimbas kod QR dan mengambil gambar isu kualiti, penghantaran dan dokumen pembekal, dengan mikrofon untuk bunyi apabila anda merakam video.",
      zh: "本应用会使用您的登录资料和工作记录（包括客户和供应商的联系方式）；邮件页面中的电子邮件；您的职务允许查看的薪资记录、身份证或护照号码和银行账户资料；以及相机（扫描二维码，拍摄质量问题、送货和供应商文件），录制视频时还会用麦克风录音。",
    },
    ai: AI,
  },
  "houzs-erp": {
    data: {
      en: "It uses your sign-in details and work records, including customer and supplier contacts; email in the mail screen; messages you write in project chats; payslips, identity card or passport numbers and bank account details; medical certificates and medical or dental claim receipts you submit; the camera, for clock-in selfies, delivery, service and document photos and videos and QR codes; the microphone, for the sound when you record a video; and your location when you clock in or out, when you arrive at a delivery stop, when you report a vehicle breakdown, while the clock-in screen is open, and " + TRIP.en + "." + CLOSED.en,
      ms: "Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan pelanggan dan pembekal; e-mel dalam skrin mel; mesej yang anda tulis dalam sembang projek; slip gaji, nombor kad pengenalan atau pasport dan butiran akaun bank; sijil cuti sakit dan resit tuntutan perubatan atau pergigian yang anda hantar; kamera, untuk swafoto daftar masuk, gambar dan video penghantaran, servis dan dokumen serta kod QR; mikrofon, untuk bunyi apabila anda merakam video; dan lokasi anda semasa daftar masuk atau keluar kerja, apabila tiba di tempat penghantaran, apabila anda melaporkan kerosakan kenderaan, semasa skrin daftar masuk dibuka, dan " + TRIP.ms + "." + CLOSED.ms,
      zh: "本应用会使用您的登录资料和工作记录（包括客户和供应商的联系方式）；邮件页面中的电子邮件；您在项目聊天中写的信息；工资单、身份证或护照号码和银行账户资料；您提交的病假单和医疗或牙科报销收据；相机（打卡自拍，拍摄送货、服务和文件的照片和视频，扫描二维码）；麦克风（录制视频时录音）；以及您的位置：上下班打卡时、到达送货点时、报告车辆故障时、打卡页面打开时，" + TRIP.zh + "。" + CLOSED.zh,
    },
    ai: AI,
  },
  "conts-erp": {
    data: {
      en: "It uses your sign-in details and work records, including guest, unit owner and supplier contacts and guests' identity card or passport numbers; email in the mail screen; payslips, identity card or passport numbers and bank account details; your leave applications and their reasons, which for medical leave can be health information; the camera and files, for your clock-in selfie and photos, videos and files of jobs, deliveries, receipts and documents; the microphone, for the sound when you record a video; and, for field staff (cleaners, technicians and renovation workers), your location when you clock in or out with a selfie." + CLOSED.en,
      ms: "Ia menggunakan butiran log masuk dan rekod kerja anda, termasuk maklumat hubungan tetamu, pemilik unit dan pembekal serta nombor kad pengenalan atau pasport tetamu; e-mel dalam skrin mel; slip gaji, nombor kad pengenalan atau pasport dan butiran akaun bank; permohonan cuti anda dan sebabnya, yang bagi cuti sakit boleh merupakan maklumat kesihatan; kamera dan fail, untuk swafoto daftar masuk serta gambar, video dan fail kerja, penghantaran, resit dan dokumen; mikrofon, untuk bunyi apabila anda merakam video; dan, bagi kakitangan lapangan (pekerja pembersihan, juruteknik dan pekerja pengubahsuaian), lokasi anda semasa daftar masuk atau keluar kerja dengan swafoto." + CLOSED.ms,
      zh: "本应用会使用您的登录资料和工作记录（包括住客、单位业主和供应商的联系方式，以及住客的身份证或护照号码）；邮件页面中的电子邮件；工资单、身份证或护照号码和银行账户资料；您的请假申请和原因（病假的原因可能属于健康信息）；相机和文件（打卡自拍，以及工作、送货、收据和文件的照片、视频和文件）；麦克风（录制视频时录音）；外勤员工（清洁人员、技术员和装修工人）打卡自拍上下班时，还会使用您的位置。" + CLOSED.zh,
    },
    ai: AI,
  },
  "houzs-hr": {
    data: {
      en: "It uses your sign-in details; your personal, employment and payroll details; health information such as medical certificates; the camera and files, for your clock-in selfie, claim receipts, leave documents and other attachments; the microphone, for the sound when you record a video; and your location when you clock in or out." + CLOSED.en,
      ms: "Ia menggunakan butiran log masuk anda; butiran peribadi, pekerjaan dan gaji anda; maklumat kesihatan seperti sijil cuti sakit; kamera dan fail, untuk swafoto daftar masuk, resit tuntutan, dokumen cuti dan lampiran lain; mikrofon, untuk bunyi apabila anda merakam video; serta lokasi anda semasa daftar masuk atau keluar kerja." + CLOSED.ms,
      zh: "本应用会使用您的登录资料；个人、雇佣和薪资资料；病假单等健康信息；相机和文件（打卡自拍、报销收据、请假文件和其他附件）；麦克风（录制视频时录音）；以及上下班打卡时的位置。" + CLOSED.zh,
    },
    ai: { en: ASKED.en + "an AI service, Anthropic in the United States.", ms: ASKED.ms + "perkhidmatan AI, Anthropic di Amerika Syarikat.", zh: ASKED.zh + "美国的 AI 服务 Anthropic。" },
  },
  connects: {
    data: {
      en: "It uses your sign-in details; your profile photo if you add one; when you are online, when you were last seen and which page of the app you are on, which colleagues can see; the customer contacts and delivery addresses, conversations, attachments and payment slips you work on; the camera and files, to attach to a conversation; and the microphone, only while you record a voice message.",
      ms: "Ia menggunakan butiran log masuk anda; gambar profil anda jika anda menambahnya; bila anda dalam talian, bila kali terakhir anda dilihat dan halaman aplikasi yang anda buka, yang boleh dilihat oleh rakan sekerja; maklumat hubungan dan alamat penghantaran pelanggan, perbualan, lampiran dan slip bayaran yang anda uruskan; kamera dan fail, untuk dilampirkan pada perbualan; serta mikrofon, hanya semasa anda merakam mesej suara.",
      zh: "本应用会使用您的登录资料；您添加的头像；您是否在线、最后上线时间和您正在查看的应用页面（同事可以看到）；您处理的客户联系方式和送货地址、对话、附件和付款单；相机和文件（添加到对话中）；以及麦克风（仅在您录制语音信息时）。",
    },
    ai: AI,
  },
};

/** What shell.js needs for one app. `server` is the app's own server.url. */
export function consentFor(app, server) {
  const a = APPS[app];
  if (!a) throw new Error("no consent text for " + app);
  return {
    version: VERSION,
    host: new URL(server).hostname,
    privacy: `https://houzs-it.github.io/houzs-mobile/privacy/${app}.html`,
    parts: ["en", "ms", "zh"].map((l) => ({
      lang: l === "zh" ? "zh-Hans" : l, words: WORDS[l], rows: ROWS[app][l], staff: STAFF[l], data: a.data[l], ai: a.ai[l],
    })),
  };
}
