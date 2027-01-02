// Writes docs/privacy/<app>.html, in English and Bahasa Malaysia. Run: node docs/privacy.mjs
// Same facts as docs/store-forms.md: when an app changes what it collects, change both.
import { writeFileSync } from 'node:fs'

const DATE = { en: '29 December 2026', ms: '29 Disember 2026' }
const HOUZS = 'Houzs Century Sdn. Bhd. (202201031135)'
const HOOKKA = 'Hookka Industries Sdn Bhd (202501060540)'
const HOOKKA_FACTORY = 'Hookka Manufacturing Sdn Bhd (202501018549)'
const CONTS = 'The Conts Sdn Bhd (202301027399)'
const VENTURE = 'HOUZS Venture Holding Sdn Bhd (202501008262)'

const account = {
  en: ['Account data', 'Your name, work email, password and account or employee number, to sign you in and to know which records are yours.'],
  ms: ['Data akaun', 'Nama, e-mel kerja, kata laluan dan nombor akaun atau nombor pekerja anda, untuk log masuk dan untuk mengenal pasti rekod anda.'],
}
const logs = {
  en: ['Technical logs', 'Sign-in times, internet address, errors and performance data, to keep the system secure and reliable.'],
  ms: ['Log teknikal', 'Masa log masuk, alamat internet, ralat dan data prestasi, untuk memastikan sistem selamat dan stabil.'],
}
const tripEn = 'During a delivery trip assigned to you, the app sends your position about every 25 seconds while the app is open, so that the dispatch team can see where the lorry is. It stops when the trip ends.'
const tripMs = 'Semasa perjalanan penghantaran yang ditugaskan kepada anda, aplikasi menghantar lokasi anda kira-kira setiap 25 saat selagi aplikasi dibuka, supaya pasukan penghantaran dapat melihat kedudukan lori. Ia berhenti apabila perjalanan tamat.'
const noBg = { en: 'The app does not read your location when it is closed or in the background.', ms: 'Aplikasi tidak membaca lokasi anda apabila ia ditutup atau berjalan di latar belakang.' }

const mailItem = {
  en: ['Email', 'Email you read, write or send in the mail screen: sender, recipients, subject, message and attachments.'],
  ms: ['E-mel', 'E-mel yang anda baca, tulis atau hantar dalam skrin mel: pengirim, penerima, tajuk, mesej dan lampiran.'],
}
// Which screens a signed-in person opens and how fast they load; `seenEn` adds what colleagues can see.
const usage = (seenEn = '', seenMs = '') => ({
  en: ['Use of the app', `Which screens you open and how fast they load, to keep the app working well and make it faster.${seenEn}`],
  ms: ['Penggunaan aplikasi', `Skrin yang anda buka dan berapa cepat ia dimuatkan, supaya aplikasi berjalan dengan baik dan lebih pantas.${seenMs}`],
})
const meetingsItem = {
  en: ['Meetings', 'Meetings you book or are invited to: title, time, people and any files.'],
  ms: ['Mesyuarat', 'Mesyuarat yang anda tempah atau dijemput: tajuk, masa, peserta dan sebarang fail.'],
}
const contactsEn = 'including the names, phone numbers, email addresses and addresses of'
const contactsMs = 'termasuk nama, nombor telefon, alamat e-mel dan alamat'

const staffOf = {
  houzs: { en: `an internal business application operated by ${HOUZS} for its staff and the staff of its related companies`, ms: `aplikasi perniagaan dalaman yang dikendalikan oleh ${HOUZS} untuk kakitangannya dan kakitangan syarikat berkaitannya` },
  other: (c) => ({ en: `an internal business application of ${c} for its own staff. The app is published by its related company, ${HOUZS}`, ms: `aplikasi perniagaan dalaman ${c} untuk kakitangannya sendiri. Aplikasi ini diterbitkan oleh syarikat berkaitannya, ${HOUZS}` }),
  houzsPartners: { en: `an internal business application operated by ${HOUZS} for staff and authorised delivery partners of the company and its related companies`, ms: `aplikasi perniagaan dalaman yang dikendalikan oleh ${HOUZS} untuk kakitangan dan rakan penghantaran yang diberi kuasa bagi syarikat ini dan syarikat berkaitannya` },
  hookka: { en: `an internal business application of ${HOOKKA} for its own staff and the staff of its related company ${HOOKKA_FACTORY}. The app is published by their related company, ${HOUZS}`, ms: `aplikasi perniagaan dalaman ${HOOKKA} untuk kakitangannya sendiri dan kakitangan syarikat berkaitannya ${HOOKKA_FACTORY}. Aplikasi ini diterbitkan oleh syarikat berkaitan mereka, ${HOUZS}` },
  venture: { en: `an internal business application of ${VENTURE} for its own staff and the staff of its related companies. The app is published by its related company, ${HOUZS}`, ms: `aplikasi perniagaan dalaman ${VENTURE} untuk kakitangannya sendiri dan kakitangan syarikat berkaitannya. Aplikasi ini diterbitkan oleh syarikat berkaitannya, ${HOUZS}` },
}

const APPS = {
  'hookka-worker': {
    removal: { en: 'on the Me screen', ms: 'pada skrin Me' },
    attendance: true,
    name: 'Hookka Worker', url: 'https://erp.hookka.com/worker', who: staffOf.hookka, permission: ['camera and location', 'kamera dan lokasi'],
    items: [
      { en: ['Account data', 'Your name, employee number and PIN, to sign you in, and your phone number, which you can change on the Me screen. Its last 4 digits are asked for when you reset a forgotten PIN.'], ms: ['Data akaun', 'Nama, nombor pekerja dan PIN anda, untuk log masuk, serta nombor telefon anda, yang boleh anda ubah pada skrin Me. 4 digit terakhirnya diminta apabila anda menetapkan semula PIN yang terlupa.'] },
      { en: ['Work records', 'Attendance records, job cards, piece records and payslips, with the bank account your pay is sent to.'], ms: ['Rekod kerja', 'Rekod kehadiran, kad kerja, rekod kerja borongan dan slip gaji, dengan akaun bank tempat gaji anda dibayar.'] },
      { en: ['Leave applications', 'The type, dates and any reason you write. For medical leave the reason can be health information. It is used only to process your leave.'], ms: ['Permohonan cuti', 'Jenis, tarikh dan sebarang sebab yang anda tulis. Bagi cuti sakit, sebab itu boleh merupakan maklumat kesihatan. Ia digunakan hanya untuk memproses cuti anda.'] },
      { en: ['Problem reports and quality checks', 'What you write and the photos you take when you report a problem or do a quality check.'], ms: ['Laporan masalah dan pemeriksaan kualiti', 'Apa yang anda tulis dan gambar yang anda ambil apabila anda melaporkan masalah atau membuat pemeriksaan kualiti.'] },
      { en: ['Camera', 'Takes your selfie when you clock in or out, takes photos for problem reports and quality checks, and scans job card QR codes. Selfies and photos are uploaded to the company system; QR scans are read on the phone.'], ms: ['Kamera', 'Mengambil swafoto anda semasa daftar masuk atau keluar kerja, mengambil gambar untuk laporan masalah dan pemeriksaan kualiti, dan mengimbas kod QR kad kerja. Swafoto dan gambar dimuat naik ke sistem syarikat; kod QR dibaca pada telefon.'] },
      { en: ['Location', `Recorded when you clock in or out, to confirm that you are at the factory. ${noBg.en}`], ms: ['Lokasi', `Direkodkan semasa anda daftar masuk atau keluar kerja, untuk mengesahkan anda berada di kilang. ${noBg.ms}`] },
      usage(),
    ],
    ai: { en: 'Company announcements may be translated by an AI service.', ms: 'Pengumuman syarikat mungkin diterjemahkan oleh perkhidmatan AI.' },
  },
  'hookka-erp': {
    removal: { en: 'on the Change password screen', ms: 'pada skrin Change password' },
    name: 'Hookka ERP', url: 'https://erp.hookka.com/m', who: staffOf.hookka, permission: ['camera and microphone', 'kamera dan mikrofon'],
    items: [
      account,
      { en: ['Work records', `The orders, production, warehouse, delivery and supplier records you work on, ${contactsEn} customers and suppliers in them.`], ms: ['Rekod kerja', `Rekod pesanan, pengeluaran, gudang, penghantaran dan pembekal yang anda uruskan, ${contactsMs} pelanggan dan pembekal di dalamnya.`] },
      { en: ['Payroll records and bank accounts', 'If your role includes HR or payroll, employees\u2019 payroll records, including their bank account numbers, identity card or passport numbers and nationality, and attendance records, with clock-in photos and locations. If the company pays you through this system, your own record and bank account are among them.'], ms: ['Rekod gaji dan akaun bank', 'Jika peranan anda merangkumi HR atau gaji, rekod gaji pekerja, termasuk nombor akaun bank, nombor kad pengenalan atau pasport dan kewarganegaraan mereka, serta rekod kehadiran dengan gambar dan lokasi daftar masuk. Jika syarikat membayar gaji anda melalui sistem ini, rekod dan akaun bank anda sendiri termasuk di dalamnya.'] },
      { en: ['Leave records', 'If your role includes HR, employees\u2019 leave records: type, including medical leave, dates and reason. For medical leave this is health information.'], ms: ['Rekod cuti', 'Jika peranan anda merangkumi HR, rekod cuti pekerja: jenis, termasuk cuti sakit, tarikh dan sebab. Bagi cuti sakit, ini ialah maklumat kesihatan.'] },
      mailItem,
      meetingsItem,
      usage(' Colleagues can see when you have the same record open.', ' Rakan sekerja boleh melihat apabila anda membuka rekod yang sama.'),
      { en: ['Camera', 'Scans QR codes and takes photos of quality issues, deliveries and supplier documents, and records videos you attach. They are uploaded to the company system. The microphone records sound only while you record a video.'], ms: ['Kamera', 'Mengimbas kod QR, mengambil gambar isu kualiti, penghantaran dan dokumen pembekal, serta merakam video yang anda lampirkan. Semuanya dimuat naik ke sistem syarikat. Mikrofon merakam bunyi hanya semasa anda merakam video.'] },
    ],
    ai: { en: 'Documents you choose to scan are read by an AI service, which returns the text and figures on them.', ms: 'Dokumen yang anda pilih untuk diimbas dibaca oleh perkhidmatan AI, yang memulangkan teks dan angka di dalamnya.' },
  },
  'houzs-erp': {
    removal: { en: 'in your profile', ms: 'dalam profil anda' },
    attendance: true,
    name: 'Houzs ERP', url: 'https://erp.houzscentury.com', who: staffOf.houzsPartners, partners: true, permission: ['camera, microphone and location', 'kamera, mikrofon dan lokasi'],
    items: [
      { en: ['Account data', 'Your name, work email and password, or staff code and PIN, to sign you in.'], ms: ['Data akaun', 'Nama, e-mel kerja dan kata laluan anda, atau kod kakitangan dan PIN, untuk log masuk.'] },
      { en: ['Work records', `Attendance records and the orders, deliveries, service cases and projects you work on, ${contactsEn} customers and suppliers in them.`], ms: ['Rekod kerja', `Rekod kehadiran serta pesanan, penghantaran, kes servis dan projek yang anda uruskan, ${contactsMs} pelanggan dan pembekal di dalamnya.`] },
      { en: ['Pay, bank account and ID', 'Your payslips, with the bank account your pay is sent to, and your identity card or passport number and nationality. If your role includes HR, payroll or finance, the same details of other people.'], ms: ['Gaji, akaun bank dan pengenalan', 'Slip gaji anda, dengan akaun bank tempat gaji anda dibayar, serta nombor kad pengenalan atau pasport dan kewarganegaraan anda. Jika peranan anda merangkumi HR, gaji atau kewangan, butiran yang sama bagi orang lain.'] },
      { en: ['Health information', 'Medical certificates and medical or dental claim receipts you submit, only to process your leave or claim. If your role approves them, those of other people.'], ms: ['Maklumat kesihatan', 'Sijil cuti sakit dan resit tuntutan perubatan atau pergigian yang anda hantar, hanya untuk memproses cuti atau tuntutan anda. Jika peranan anda meluluskannya, dokumen orang lain juga.'] },
      mailItem,
      { en: ['Messages in the app', 'What you write in a project chat. Other staff who can open the project can read it.'], ms: ['Mesej dalam aplikasi', 'Apa yang anda tulis dalam sembang projek. Kakitangan lain yang boleh membuka projek itu boleh membacanya.'] },
      meetingsItem,
      usage(' Colleagues can see whether you are online, when you were last seen and which screen you are on.', ' Rakan sekerja boleh melihat sama ada anda dalam talian, bila kali terakhir anda dilihat dan skrin yang anda buka.'),
      { en: ['Camera', 'Takes your selfie when you clock in or out, takes delivery, service and document photos and videos, and scans QR codes. Photos and videos are uploaded to the company system. The microphone records sound only while you record a video.'], ms: ['Kamera', 'Mengambil swafoto anda semasa daftar masuk atau keluar kerja, mengambil gambar dan video penghantaran, servis dan dokumen, serta mengimbas kod QR. Gambar dan video dimuat naik ke sistem syarikat. Mikrofon merakam bunyi hanya semasa anda merakam video.'] },
      { en: ['Location', `Recorded when you clock in or out, when you arrive at a delivery stop or add your location to a proof of delivery, and when you report a vehicle breakdown. The clock-in screen also reads your location while it is open, to show how far you are from the work site. ${tripEn} ${noBg.en}`], ms: ['Lokasi', `Direkodkan semasa anda daftar masuk atau keluar kerja, apabila anda tiba di tempat penghantaran atau menambah lokasi anda pada bukti penghantaran, dan apabila anda melaporkan kerosakan kenderaan. Skrin daftar masuk juga membaca lokasi anda semasa ia dibuka, untuk menunjukkan jarak anda dari tempat kerja. ${tripMs} ${noBg.ms}`] },
    ],
    ai: { en: 'Payment slips, bills and order documents you choose to scan are read by an AI service, which returns the text and figures on them. Announcements may be translated by it.', ms: 'Slip bayaran, bil dan dokumen pesanan yang anda pilih untuk diimbas dibaca oleh perkhidmatan AI, yang memulangkan teks dan angka di dalamnya. Pengumuman juga mungkin diterjemahkan olehnya.' },
    extra: { en: 'Delivery addresses are sent to map services to plan routes.', ms: 'Alamat penghantaran dihantar kepada perkhidmatan peta untuk merancang laluan.' },
  },
  'conts-erp': {
    removal: { en: 'in My account (field staff: tap the Settings gear, then My account)', ms: 'dalam My account (kakitangan lapangan: ketik gear Tetapan, kemudian My account)' },
    attendance: true,
    name: 'The Conts ERP', url: 'https://erp.theconts.com', who: staffOf.other(CONTS), permission: ['camera, microphone and location', 'kamera, mikrofon dan lokasi'],
    items: [
      { en: ['Account data', 'Your name, work email and password, or employee ID and PIN, to sign you in.'], ms: ['Data akaun', 'Nama, e-mel kerja dan kata laluan anda, atau ID pekerja dan PIN, untuk log masuk.'] },
      { en: ['Work records', `Attendance records and the units, reservations, cleaning, maintenance and supply records you work on, ${contactsEn} guests, unit owners and suppliers in them, and guests\u2019 identity card or passport numbers, dates of birth and nationality. The supply and renovation screens in the app carry the name Dream Crafter.`], ms: ['Rekod kerja', `Rekod kehadiran serta rekod unit, tempahan, pembersihan, penyelenggaraan dan bekalan yang anda uruskan, ${contactsMs} tetamu, pemilik unit dan pembekal di dalamnya, serta nombor kad pengenalan atau pasport, tarikh lahir dan kewarganegaraan tetamu. Skrin bekalan dan pengubahsuaian dalam aplikasi menggunakan nama Dream Crafter.`] },
      { en: ['Leave applications', 'The type, dates and any reason you write when you apply for leave. For medical leave the reason can be health information. It is used only to process your leave. If your role includes HR, the same details of other people.'], ms: ['Permohonan cuti', 'Jenis, tarikh dan sebarang sebab yang anda tulis apabila memohon cuti. Bagi cuti sakit, sebabnya boleh merupakan maklumat kesihatan. Ia digunakan hanya untuk memproses cuti anda. Jika peranan anda merangkumi HR, butiran yang sama bagi orang lain.'] },
      { en: ['Pay, bank account and ID', 'Your payslips, with the bank account your pay is sent to, and the bank account your claims are paid to, and your identity card or passport number and nationality. If your role includes HR or finance, the same details of other people.'], ms: ['Gaji, akaun bank dan pengenalan', 'Slip gaji anda, dengan akaun bank tempat gaji anda dibayar, dan akaun bank tempat tuntutan anda dibayar, serta nombor kad pengenalan atau pasport dan kewarganegaraan anda. Jika peranan anda merangkumi HR atau kewangan, butiran yang sama bagi orang lain.'] },
      mailItem,
      { en: ['Messages in the app', 'What you write to guests in the Messages screen and in project chats, with any files. Other staff who are given access can read it.'], ms: ['Mesej dalam aplikasi', 'Apa yang anda tulis kepada tetamu dalam skrin Messages dan dalam sembang projek, bersama sebarang fail. Kakitangan lain yang diberi akses boleh membacanya.'] },
      meetingsItem,
      usage(),
      { en: ['Camera and files', 'Takes your selfie when you clock in or out, and takes or attaches photos, videos and files of jobs, deliveries, receipts and documents. They are uploaded to the company system. The microphone records sound only while you record a video.'], ms: ['Kamera dan fail', 'Mengambil swafoto anda semasa daftar masuk atau keluar kerja, serta mengambil atau melampirkan gambar, video dan fail kerja, penghantaran, resit dan dokumen. Semuanya dimuat naik ke sistem syarikat. Mikrofon merakam bunyi hanya semasa anda merakam video.'] },
      { en: ['Location', `Read only when field staff (cleaners, technicians and renovation workers) clock in or out with a selfie, and saved with that attendance record when the phone gives it. ${noBg.en}`], ms: ['Lokasi', `Dibaca hanya apabila kakitangan lapangan (pekerja pembersihan, juruteknik dan pekerja pengubahsuaian) daftar masuk atau keluar kerja dengan swafoto, dan disimpan bersama rekod kehadiran itu apabila telefon memberikannya. ${noBg.ms}`] },
    ],
    ai: { en: 'When the company turns these functions on, an AI service reads bills and documents you choose to scan and drafts replies to guests for staff to check.', ms: 'Apabila syarikat menghidupkan fungsi ini, perkhidmatan AI membaca bil dan dokumen yang anda pilih untuk diimbas dan menyediakan draf balasan kepada tetamu untuk disemak oleh kakitangan.' },
  },
  'houzs-hr': {
    removal: { en: 'in Settings', ms: 'dalam Settings', toHr: true },
    attendance: true,
    name: 'Houzs HR', url: 'https://hrms.houzscentury.com', who: staffOf.houzs, permission: ['camera, microphone and location', 'kamera, mikrofon dan lokasi'],
    items: [
      account,
      { en: ['Personal and employment details', 'Phone number, address, personal email, date of birth, identity card or passport number, marital status, family members, emergency contact, bank account and statutory numbers, for employment, payroll and statutory filings. Race and religion may be recorded for statutory forms and holidays.'], ms: ['Butiran peribadi dan pekerjaan', 'Nombor telefon, alamat, e-mel peribadi, tarikh lahir, nombor kad pengenalan atau pasport, status perkahwinan, ahli keluarga, orang untuk dihubungi semasa kecemasan, akaun bank dan nombor berkanun, untuk pekerjaan, gaji dan pemfailan berkanun. Bangsa dan agama mungkin direkodkan untuk borang berkanun dan cuti.'] },
      { en: ['Work records', 'Attendance, leave, overtime, claims and payslips.'], ms: ['Rekod kerja', 'Kehadiran, cuti, kerja lebih masa, tuntutan dan slip gaji.'] },
      { en: ['Health information', 'Medical certificates and medical claims you submit, only to process your leave or claim.'], ms: ['Maklumat kesihatan', 'Sijil cuti sakit dan tuntutan perubatan yang anda hantar, hanya untuk memproses cuti atau tuntutan anda.'] },
      meetingsItem,
      { en: ['Camera and files', 'Takes your selfie when you clock in or out, and takes or attaches photos, videos and files, such as claim receipts, leave documents, a profile photo and other attachments. They are uploaded to the company system. The microphone records sound only while you record a video.'], ms: ['Kamera dan fail', 'Mengambil swafoto anda semasa daftar masuk atau keluar kerja, serta mengambil atau melampirkan gambar, video dan fail, seperti resit tuntutan, dokumen cuti, gambar profil dan lampiran lain. Semuanya dimuat naik ke sistem syarikat. Mikrofon merakam bunyi hanya semasa anda merakam video.'] },
      { en: ['Location', `Read when you clock in or out, to check how far you are from the office, and saved with that attendance record. ${noBg.en}`], ms: ['Lokasi', `Dibaca semasa anda daftar masuk atau keluar kerja, untuk menyemak jarak anda dari pejabat, dan disimpan bersama rekod kehadiran itu. ${noBg.ms}`] },
    ],
    extra: { en: 'Payroll and statutory details are given to government bodies such as KWSP, PERKESO and LHDN, and to the bank that pays salaries, as the law and your employment require.', ms: 'Butiran gaji dan berkanun diberikan kepada badan kerajaan seperti KWSP, PERKESO dan LHDN, serta kepada bank yang membayar gaji, seperti yang dikehendaki oleh undang-undang dan pekerjaan anda.' },
  },
  connects: {
    removal: { en: 'in your profile', ms: 'dalam profil anda' },
    name: 'Connects', url: 'https://chat.houzscentury.com', who: staffOf.houzs, permission: ['camera and microphone', 'kamera dan mikrofon'],
    items: [
      account,
      { en: ['Asking for access', 'If you ask for access on the sign-in page: your name, work email, phone number, department, any note and your internet address, so that the company can decide.'], ms: ['Memohon akses', 'Jika anda memohon akses pada halaman log masuk: nama, e-mel kerja, nombor telefon, jabatan, sebarang nota dan alamat internet anda, supaya syarikat boleh membuat keputusan.'] },
      { en: ['Profile photo and online status', 'A profile photo if you add one. Colleagues can see whether you are online, when you were last seen and which page of the app you are on.'], ms: ['Gambar profil dan status dalam talian', 'Gambar profil jika anda menambahnya. Rakan sekerja boleh melihat sama ada anda dalam talian, bila kali terakhir anda dilihat dan halaman aplikasi yang anda buka.'] },
      usage(),
      { en: ['Work records', 'Customer names, phone numbers, delivery addresses, conversations, attachments and payment slips you work on.'], ms: ['Rekod kerja', 'Nama, nombor telefon dan alamat penghantaran pelanggan, perbualan, lampiran dan slip bayaran yang anda uruskan.'] },
      { en: ['Messages to colleagues', 'What you write in Internal chat, with any photos and files. Colleagues who can open that chat can read it.'], ms: ['Mesej kepada rakan sekerja', 'Apa yang anda tulis dalam Internal chat, bersama sebarang gambar dan fail. Rakan sekerja yang boleh membuka sembang itu boleh membacanya.'] },
      { en: ['Camera and files', 'Used when you take a photo or choose a file to attach to a customer conversation or a message to colleagues.'], ms: ['Kamera dan fail', 'Digunakan apabila anda mengambil gambar atau memilih fail untuk dilampirkan pada perbualan pelanggan atau mesej kepada rakan sekerja.'] },
      { en: ['Microphone', 'Used only while you record a voice message for a customer. The recording is sent when you send the message.'], ms: ['Mikrofon', 'Digunakan hanya semasa anda merakam mesej suara untuk pelanggan. Rakaman dihantar apabila anda menghantar mesej itu.'] },
    ],
    ai: { en: 'An AI service reads payment slips and, where the company turns on automatic replies, receives the conversation and the customer details needed to answer.', ms: 'Perkhidmatan AI membaca slip bayaran dan, apabila syarikat menghidupkan balasan automatik, menerima perbualan dan butiran pelanggan yang diperlukan untuk menjawab.' },
    extra: { en: 'WhatsApp (Meta) carries the messages you exchange with customers.', ms: 'WhatsApp (Meta) menghantar mesej antara anda dengan pelanggan.' },
    note: { en: 'Customers: the notice about your own data is at <a href="https://chat.houzscentury.com/privacy">chat.houzscentury.com/privacy</a>.', ms: 'Pelanggan: notis tentang data anda sendiri ada di <a href="https://chat.houzscentury.com/privacy">chat.houzscentury.com/privacy</a>.' },
  },
  // No "Request account removal" in this system yet, so removal is by email only.
  'houzs-venture': {
    attendance: true, date: { en: '2 January 2027', ms: '2 Januari 2027' },
    name: 'Houzs Venture', url: 'https://erp.houzsventure.com', who: staffOf.venture, permission: ['camera, microphone and location', 'kamera, mikrofon dan lokasi'], hosts: 'Vercel, Cloudflare',
    items: [
      account,
      { en: ['Pay, bank account and ID', 'Your phone number, address, emergency contact, employment details, payslips, commission, bank account, identity card number and tax and statutory numbers. If your role includes HR, payroll or finance, the same details of other people.'], ms: ['Gaji, akaun bank dan pengenalan', 'Nombor telefon, alamat, orang untuk dihubungi semasa kecemasan, butiran pekerjaan, slip gaji, komisen, akaun bank, nombor kad pengenalan serta nombor cukai dan berkanun anda. Jika peranan anda merangkumi HR, gaji atau kewangan, butiran yang sama bagi orang lain.'] },
      { en: ['Work records', `Attendance, leave, overtime and claims, and the sales orders, customer, finance, hiring and marketing records your role allows, ${contactsEn} customers and job applicants in them.`], ms: ['Rekod kerja', `Kehadiran, cuti, kerja lebih masa dan tuntutan, serta rekod pesanan jualan, pelanggan, kewangan, pengambilan pekerja dan pemasaran yang dibenarkan oleh peranan anda, ${contactsMs} pelanggan dan pemohon kerja di dalamnya.`] },
      { en: ['Health information', 'Medical certificates and medical claims you submit, only to process your leave or claim. If your role approves them, those of other people.'], ms: ['Maklumat kesihatan', 'Sijil cuti sakit dan tuntutan perubatan yang anda hantar, hanya untuk memproses cuti atau tuntutan anda. Jika peranan anda meluluskannya, dokumen orang lain juga.'] },
      { en: ['Messages with customers', 'What you write to and receive from customers through WhatsApp, Messenger and Instagram, with photos, videos, voice notes and files. Other staff who are given access can read it.'], ms: ['Mesej dengan pelanggan', 'Apa yang anda tulis kepada dan terima daripada pelanggan melalui WhatsApp, Messenger dan Instagram, bersama gambar, video, nota suara dan fail. Kakitangan lain yang diberi akses boleh membacanya.'] },
      meetingsItem,
      { en: ['Use of the app', 'Which screens you open and when you were last in the app, to keep the system secure and working well.'], ms: ['Penggunaan aplikasi', 'Skrin yang anda buka dan bila kali terakhir anda menggunakan aplikasi, untuk memastikan sistem selamat dan berjalan dengan baik.'] },
      { en: ['Camera and files', 'Takes your selfie when you clock in or out, and takes or attaches photos, videos and files, such as claim receipts, leave documents, payment documents and pictures for customers. They are uploaded to the company system.'], ms: ['Kamera dan fail', 'Mengambil swafoto anda semasa daftar masuk atau keluar kerja, serta mengambil atau melampirkan gambar, video dan fail, seperti resit tuntutan, dokumen cuti, dokumen bayaran dan gambar untuk pelanggan. Semuanya dimuat naik ke sistem syarikat.'] },
      { en: ['Microphone', 'Used only while you record a voice note or a video. The recording is sent when you send it.'], ms: ['Mikrofon', 'Digunakan hanya semasa anda merakam nota suara atau video. Rakaman dihantar apabila anda menghantarnya.'] },
      { en: ['Location', `Read when you clock in or out, to compare it with your work place, and saved with that attendance record. ${noBg.en}`], ms: ['Lokasi', `Dibaca semasa anda daftar masuk atau keluar kerja, untuk dibandingkan dengan tempat kerja anda, dan disimpan bersama rekod kehadiran itu. ${noBg.ms}`] },
    ],
    ai: { en: 'It reads documents you choose to scan and, where the company turns on automatic replies, receives the customer conversation needed to answer. Voice notes may be turned into text by ElevenLabs (United States).', ms: 'Ia membaca dokumen yang anda pilih untuk diimbas dan, apabila syarikat menghidupkan balasan automatik, menerima perbualan pelanggan yang diperlukan untuk menjawab. Nota suara mungkin ditukar kepada teks oleh ElevenLabs (Amerika Syarikat).' },
    extra: { en: 'Meta (WhatsApp, Messenger and Instagram) carries the messages you exchange with customers. Payroll and statutory details are given to government bodies such as KWSP, PERKESO and LHDN, and to the bank that pays salaries, as the law and your employment require.', ms: 'Meta (WhatsApp, Messenger dan Instagram) menghantar mesej antara anda dengan pelanggan. Butiran gaji dan berkanun diberikan kepada badan kerajaan seperti KWSP, PERKESO dan LHDN, serta kepada bank yang membayar gaji, seperti yang dikehendaki oleh undang-undang dan pekerjaan anda.' },
    note: { en: 'Customers: the notice about your own data is at <a href="https://erp.houzsventure.com/privacy">erp.houzsventure.com/privacy</a>.', ms: 'Pelanggan: notis tentang data anda sendiri ada di <a href="https://erp.houzsventure.com/privacy">erp.houzsventure.com/privacy</a>.' },
  },
}

const mail = (a) => `<a href="mailto:it@houzscentury.com?subject=${encodeURIComponent('Data request - ' + a.name)}">it@houzscentury.com</a>`
const list = (rows) => `<ul>\n${rows.map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('\n')}\n</ul>`

const TEXT = {
  en: (a) => `<h1>${a.name} — Privacy Policy</h1>
<p>Effective date: ${(a.date ?? DATE).en} · <a href="#ms">Bahasa Malaysia</a></p>
<p><strong>${a.name}</strong> is ${a.who.en}. It opens the company system at ${a.url}. Accounts are created and removed by the company; there is no public sign-up.</p>
<h2>What the app collects, and why</h2>
${list([...a.items, logs].map((i) => i.en))}
<p>This data comes from you, from the company and from the work you do in the app. ${a.attendance ? 'Account data and attendance records are needed to use the app; without them the company cannot give you access or record your work.' : 'Account data is needed to use the app; without it the company cannot give you access.'} Other photos, files and recordings are sent only when you choose to add them.</p>
<h2>Who receives it</h2>
<p>Data is used only to run company operations. It is not sold and is not used for advertising or tracking. Staff of the company and its related companies${a.partners ? ', and authorised delivery partners,' : ''} see what their role allows. These service providers handle data for us:</p>
<ul>
<li><strong>Hosting, database, email and error monitoring providers</strong>, such as ${a.hosts ?? 'Cloudflare'} and Supabase.</li>
<li><strong>AI services</strong> (Anthropic, United States). ${a.ai ? a.ai.en + ' ' : ''}When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to that service.</li>
${a.extra ? `<li>${a.extra.en}</li>\n` : ''}</ul>
<p>Some of these providers store or process data outside Malaysia, mainly in Singapore and the United States.</p>
<h2>How it is protected</h2>
<p>Data travels over an encrypted connection (HTTPS). Staff can open only what their role allows. If you unlock the app with your fingerprint, face or phone passcode, your phone does the check; the app never receives your fingerprint or face data.</p>
<h2>How long it is kept</h2>
<p>Records are kept while they are needed for company operations, and for as long as employment, tax and accounting law requires.</p>
<h2 id="delete">Your choices, and deleting your account or data</h2>
<p>Permission for the ${a.permission[0]} can be switched off at any time in your phone settings${a.permission[0].includes('microphone') ? ', where your phone shows it' : ''}; the features that need it then stop working. To ask for a copy or correction of your data, to limit how it is used or withdraw consent, or to have your account and data deleted, email ${mail(a)}.${a.removal ? ` You can also use "Request account removal" ${a.removal.en}; it sends your request to ${a.removal.toHr ? 'HR' : 'IT'} and removes nothing by itself.` : ''} Records the law requires the company to keep are kept until that period ends.</p>
${a.note ? `<p>${a.note.en}</p>\n` : ''}<h2>Children</h2>
<p>This app is for ${a.partners ? 'staff and authorised delivery partners' : 'employees'} only and is not directed at children.</p>`,
  ms: (a) => `<h1>${a.name} — Dasar Privasi</h1>
<p>Tarikh berkuat kuasa: ${(a.date ?? DATE).ms} · <a href="#en">English</a></p>
<p><strong>${a.name}</strong> ialah ${a.who.ms}. Ia membuka sistem syarikat di ${a.url}. Akaun dibuka dan ditutup oleh syarikat; tiada pendaftaran awam.</p>
<h2>Data yang dikumpul, dan sebabnya</h2>
${list([...a.items, logs].map((i) => i.ms))}
<p>Data ini datang daripada anda, daripada syarikat dan daripada kerja yang anda lakukan dalam aplikasi. ${a.attendance ? 'Data akaun dan rekod kehadiran diperlukan untuk menggunakan aplikasi; tanpanya syarikat tidak dapat memberi anda akses atau merekodkan kerja anda.' : 'Data akaun diperlukan untuk menggunakan aplikasi; tanpanya syarikat tidak dapat memberi anda akses.'} Gambar, fail dan rakaman lain dihantar hanya apabila anda memilih untuk menambahnya.</p>
<h2>Siapa yang menerimanya</h2>
<p>Data digunakan hanya untuk menjalankan operasi syarikat. Data tidak dijual dan tidak digunakan untuk pengiklanan atau penjejakan. Kakitangan syarikat dan syarikat berkaitannya${a.partners ? ', serta rakan penghantaran yang diberi kuasa,' : ''} melihat apa yang dibenarkan oleh peranan mereka. Pembekal perkhidmatan ini mengendalikan data bagi pihak kami:</p>
<ul>
<li><strong>Pembekal pengehosan, pangkalan data, e-mel dan pemantauan ralat</strong>, seperti ${a.hosts ?? 'Cloudflare'} dan Supabase.</li>
<li><strong>Perkhidmatan AI</strong> (Anthropic, Amerika Syarikat). ${a.ai ? a.ai.ms + ' ' : ''}Apabila kakitangan yang diberi kuasa bertanya kepada pembantu AI tentang rekod syarikat, rekod yang diperlukan untuk menjawab dihantar kepada perkhidmatan itu.</li>
${a.extra ? `<li>${a.extra.ms}</li>\n` : ''}</ul>
<p>Sebahagian pembekal ini menyimpan atau memproses data di luar Malaysia, terutamanya di Singapura dan Amerika Syarikat.</p>
<h2>Cara data dilindungi</h2>
<p>Data dihantar melalui sambungan yang disulitkan (HTTPS). Kakitangan hanya boleh membuka apa yang dibenarkan oleh peranan mereka. Jika anda membuka kunci aplikasi dengan cap jari, wajah atau kod laluan telefon, telefon anda yang membuat semakan itu; aplikasi tidak pernah menerima data cap jari atau wajah anda.</p>
<h2>Tempoh data disimpan</h2>
<p>Rekod disimpan selagi diperlukan untuk operasi syarikat, dan selama tempoh yang dikehendaki oleh undang-undang pekerjaan, cukai dan perakaunan.</p>
<h2 id="padam">Pilihan anda, dan memadam akaun atau data</h2>
<p>Kebenaran untuk ${a.permission[1]} boleh dimatikan pada bila-bila masa dalam tetapan telefon anda${a.permission[1].includes('mikrofon') ? ', jika telefon anda memaparkannya' : ''}; fungsi yang memerlukannya akan berhenti. Untuk meminta salinan atau pembetulan data anda, mengehadkan penggunaannya atau menarik balik persetujuan, atau memadam akaun dan data anda, e-mel ${mail(a)}.${a.removal ? ` Anda juga boleh menggunakan "Request account removal" ${a.removal.ms}; ia menghantar permintaan anda kepada ${a.removal.toHr ? 'HR' : 'IT'} dan tidak memadam apa-apa dengan sendirinya.` : ''} Rekod yang wajib disimpan oleh syarikat di sisi undang-undang disimpan sehingga tempoh itu tamat.</p>
${a.note ? `<p>${a.note.ms}</p>\n` : ''}<h2>Kanak-kanak</h2>
<p>Aplikasi ini untuk ${a.partners ? 'kakitangan dan rakan penghantaran yang diberi kuasa' : 'pekerja'} sahaja dan tidak ditujukan kepada kanak-kanak.</p>`,
}

for (const [slug, a] of Object.entries(APPS)) {
  writeFileSync(new URL(`./privacy/${slug}.html`, import.meta.url), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${a.name} — Privacy Policy</title>
<style>body{font-family:-apple-system,Segoe UI,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.6;color:#222}h1{font-size:1.5em}h2{font-size:1.15em}section+section{border-top:1px solid #ccc;margin-top:48px;padding-top:24px}</style></head>
<body>
<section id="en">
${TEXT.en(a)}
</section>
<section id="ms" lang="ms">
${TEXT.ms(a)}
</section>
</body></html>
`)
}
