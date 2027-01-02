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
  "houzs-venture": {
    data: {
      en: "It uses your sign-in details; your employment and payroll details, identity card number and bank account; health information such as medical certificates you submit; your work records, including customer contacts and conversations and the finance records your role allows; the camera and files, for your clock-in selfie, claim receipts, documents and photos and videos for customers; the microphone, for voice notes and the sound when you record a video; and your location when you clock in or out." + CLOSED.en,
      ms: "Ia menggunakan butiran log masuk anda; butiran pekerjaan dan gaji, nombor kad pengenalan dan akaun bank anda; maklumat kesihatan seperti sijil cuti sakit yang anda hantar; rekod kerja anda, termasuk maklumat hubungan dan perbualan pelanggan serta rekod kewangan yang dibenarkan oleh peranan anda; kamera dan fail, untuk swafoto daftar masuk, resit tuntutan, dokumen serta gambar dan video untuk pelanggan; mikrofon, untuk nota suara dan bunyi apabila anda merakam video; serta lokasi anda semasa daftar masuk atau keluar kerja." + CLOSED.ms,
      zh: "本应用会使用您的登录资料；雇佣和薪资资料、身份证号码和银行账户；您提交的病假单等健康信息；您的工作记录（包括客户的联系方式和对话，以及您的职务允许查看的财务记录）；相机和文件（打卡自拍、报销收据、文件，以及发给客户的照片和视频）；麦克风（语音留言，以及录制视频时录音）；以及上下班打卡时的位置。" + CLOSED.zh,
    },
    ai: {
      en: AI.en + " Voice notes may be turned into text by ElevenLabs, also in the United States.",
      ms: AI.ms + " Nota suara mungkin ditukar kepada teks oleh ElevenLabs, juga di Amerika Syarikat.",
      zh: AI.zh + "语音留言可能由同在美国的 ElevenLabs 转成文字。",
    },
    // Its exports, documents and stored files have no /api/ and no file name at the end.
    files: "^/files/|/export$|-doc$|^/my-payslip/|^/member/crm-media/|^/marketing/products/pdf$|^/attendance/close/register$|^/hr-costing/payroll/[^/]+/(bank-transfer|statutory)$",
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
    ...(a.files ? { files: a.files } : {}),
    parts: ["en", "ms", "zh"].map((l) => ({ lang: l === "zh" ? "zh-Hans" : l, staff: STAFF[l], data: a.data[l], ai: a.ai[l] })),
  };
}
