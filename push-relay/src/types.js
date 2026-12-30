// The closed list of alerts. A caller picks a type; it can never send words of its own.
// None of these sentences may carry a name, amount, address, plate number or message text.
//
// ms, zh, my, bn and ne have NOT been checked by a native speaker. Have each one read
// before the language is relied on. Burmese is Unicode, not Zawgyi.
export const LANGS = ["en", "ms", "zh", "my", "bn", "ne"];

const t = (en, ms, zh, my, bn, ne) => ({ en, ms, zh, my, bn, ne });

export const TYPES = {
  leave_answer: t(
    "Leave: you have an answer",
    "Cuti: anda ada jawapan",
    "请假：已有回复",
    "ခွင့်: အဖြေရပါပြီ",
    "ছুটি: আপনার উত্তর এসেছে",
    "बिदा: तपाईंको जवाफ आएको छ",
  ),
  time_answer: t(
    "Time record: you have an answer",
    "Rekod masa: anda ada jawapan",
    "考勤时间：已有回复",
    "အလုပ်ချိန်မှတ်တမ်း: အဖြေရပါပြီ",
    "সময়ের হিসাব: আপনার উত্তর এসেছে",
    "समय रेकर्ड: तपाईंको जवाफ आएको छ",
  ),
  claim_answer: t(
    "Claim: you have an answer",
    "Tuntutan: anda ada jawapan",
    "报销：已有回复",
    "တောင်းခံလွှာ: အဖြေရပါပြီ",
    "ক্লেইম: আপনার উত্তর এসেছে",
    "दाबी: तपाईंको जवाफ आएको छ",
  ),
  overtime_answer: t(
    "Overtime: you have an answer",
    "Kerja lebih masa: anda ada jawapan",
    "加班：已有回复",
    "အချိန်ပို: အဖြေရပါပြီ",
    "ওভারটাইম: আপনার উত্তর এসেছে",
    "ओभरटाइम: तपाईंको जवाफ आएको छ",
  ),
  attendance_answer: t(
    "Attendance: you have an answer",
    "Kehadiran: anda ada jawapan",
    "出勤：已有回复",
    "တက်ရောက်မှု: အဖြေရပါပြီ",
    "হাজিরা: আপনার উত্তর এসেছে",
    "हाजिरी: तपाईंको जवाफ आएको छ",
  ),
  request_answer: t(
    "Your request has an answer",
    "Permohonan anda sudah dijawab",
    "您的申请已有回复",
    "သင့်တောင်းဆိုချက်အတွက် အဖြေရပါပြီ",
    "আপনার অনুরোধের উত্তর এসেছে",
    "तपाईंको अनुरोधको जवाफ आएको छ",
  ),
  leave_request: t(
    "A leave request is waiting for you",
    "Satu permohonan cuti menunggu anda",
    "有一个请假申请等您处理",
    "ခွင့်တောင်းခံမှုတစ်ခု သင့်ကို စောင့်နေပါသည်",
    "একটি ছুটির আবেদন আপনার অপেক্ষায় আছে",
    "एउटा बिदा अनुरोध तपाईंको पर्खाइमा छ",
  ),
  time_request: t(
    "A time change request is waiting for you",
    "Satu permohonan ubah masa menunggu anda",
    "有一个改考勤时间的申请等您处理",
    "အလုပ်ချိန်ပြင်ရန် တောင်းခံမှုတစ်ခု သင့်ကို စောင့်နေပါသည်",
    "সময় সংশোধনের একটি আবেদন আপনার অপেক্ষায় আছে",
    "समय सच्याउने एउटा अनुरोध तपाईंको पर्खाइमा छ",
  ),
  approval_request: t(
    "New approval waiting",
    "Ada kelulusan baharu menunggu",
    "有新的审批等您处理",
    "အတည်ပြုရန် အသစ်တစ်ခု စောင့်နေပါသည်",
    "নতুন একটি অনুমোদন অপেক্ষায় আছে",
    "नयाँ स्वीकृति पर्खाइमा छ",
  ),
  approval_answer: t(
    "Approval: you have an answer",
    "Kelulusan: anda ada jawapan",
    "审批：已有回复",
    "အတည်ပြုချက်: အဖြေရပါပြီ",
    "অনুমোদন: আপনার উত্তর এসেছে",
    "स्वीकृति: तपाईंको जवाफ आएको छ",
  ),
  announcement: t(
    "New announcement",
    "Pengumuman baharu",
    "有新公告",
    "ကြေညာချက်အသစ် ရှိပါသည်",
    "নতুন ঘোষণা",
    "नयाँ सूचना",
  ),
  clock_in: t(
    "Remember to clock in",
    "Jangan lupa rekod masuk kerja",
    "记得打卡上班",
    "အလုပ်ဝင်ချိန် မှတ်ရန် မမေ့ပါနှင့်",
    "কাজে ঢোকার সময় পাঞ্চ করতে ভুলবেন না",
    "काममा आउँदा हाजिर गर्न नबिर्सनुहोस्",
  ),
  clock_out: t(
    "Remember to clock out",
    "Jangan lupa rekod keluar kerja",
    "记得打卡下班",
    "အလုပ်ဆင်းချိန် မှတ်ရန် မမေ့ပါနှင့်",
    "কাজ শেষে পাঞ্চ করতে ভুলবেন না",
    "काम सकेपछि हाजिर गर्न नबिर्सनुहोस्",
  ),
  job_assigned: t(
    "New job for you",
    "Ada kerja baharu untuk anda",
    "您有新的工作",
    "သင့်အတွက် အလုပ်အသစ်ရှိပါသည်",
    "আপনার জন্য নতুন কাজ আছে",
    "तपाईंको लागि नयाँ काम छ",
  ),
  passkey_today: t(
    "A pass key is needed today",
    "Pas masuk diperlukan hari ini",
    "今天需要准备门禁钥匙",
    "ယနေ့ ဝင်ခွင့်သော့ လိုအပ်ပါသည်",
    "আজ একটি পাস কী দরকার",
    "आज पास की चाहिन्छ",
  ),
  delivery_problem: t(
    "A delivery has a problem",
    "Ada masalah penghantaran",
    "有送货问题",
    "ပို့ဆောင်မှုတစ်ခုတွင် ပြဿနာရှိပါသည်",
    "একটি ডেলিভারিতে সমস্যা হয়েছে",
    "एउटा डेलिभरीमा समस्या छ",
  ),
  vehicle_breakdown: t(
    "A vehicle breakdown was reported",
    "Kerosakan kenderaan dilaporkan",
    "有车辆故障报告",
    "ယာဉ်ပျက်ကြောင်း သတင်းပို့ထားပါသည်",
    "একটি গাড়ি বিকল হওয়ার খবর এসেছে",
    "सवारी बिग्रेको खबर आएको छ",
  ),
  vehicle_reminder: t(
    "A vehicle document needs attention",
    "Dokumen kenderaan perlu perhatian",
    "有车辆证件需要处理",
    "ယာဉ်စာရွက်စာတမ်းတစ်ခုကို စစ်ဆေးရန် လိုပါသည်",
    "গাড়ির একটি কাগজ দেখা দরকার",
    "सवारीको कागजात हेर्नुपर्ने छ",
  ),
  customer_message: t(
    "New customer message",
    "Mesej pelanggan baharu",
    "有新的客户消息",
    "ဖောက်သည်ထံမှ စာအသစ်ရှိပါသည်",
    "গ্রাহকের নতুন বার্তা",
    "ग्राहकको नयाँ सन्देश",
  ),
  mention: t(
    "A colleague mentioned you",
    "Rakan sekerja menyebut anda",
    "同事提到了您",
    "လုပ်ဖော်ကိုင်ဖက်က သင့်ကို ဖော်ပြထားပါသည်",
    "একজন সহকর্মী আপনাকে উল্লেখ করেছেন",
    "एक सहकर्मीले तपाईंलाई उल्लेख गर्नुभयो",
  ),
  pin_changed: t(
    "Your PIN was changed. If this was not you, tell your supervisor or HR now.",
    "PIN anda telah ditukar. Jika bukan anda, beritahu penyelia atau HR sekarang.",
    "您的 PIN 已被更换。如果不是您本人，请马上告诉主管或人事部。",
    "သင့် PIN ကို ပြောင်းလိုက်ပါပြီ။ သင်မဟုတ်ပါက ကြီးကြပ်သူ သို့မဟုတ် HR ကို ချက်ချင်းပြောပါ။",
    "আপনার পিন বদলানো হয়েছে। আপনি না করলে এখনই সুপারভাইজার বা HR-কে জানান।",
    "तपाईंको PIN फेरिएको छ। तपाईंले नगर्नुभएको भए अहिले नै सुपरभाइजर वा HR लाई भन्नुहोस्।",
  ),
  phone_changed: t(
    "Your phone number on record was changed. If this was not you, tell HR now.",
    "Nombor telefon anda dalam rekod telah ditukar. Jika bukan anda, beritahu HR sekarang.",
    "系统里您的电话号码已被更改。如果不是您本人，请马上告诉人事部。",
    "စနစ်ထဲရှိ သင့်ဖုန်းနံပါတ်ကို ပြောင်းလိုက်ပါပြီ။ သင်မဟုတ်ပါက HR ကို ချက်ချင်းပြောပါ။",
    "রেকর্ডে আপনার ফোন নম্বর বদলানো হয়েছে। আপনি না করলে এখনই HR-কে জানান।",
    "रेकर्डमा तपाईंको फोन नम्बर फेरिएको छ। तपाईंले नगर्नुभएको भए अहिले नै HR लाई भन्नुहोस्।",
  ),
  security_notice: t(
    "A sign-in security notice needs your attention",
    "Ada notis keselamatan log masuk untuk anda semak",
    "有一条登录安全通知需要您查看",
    "အကောင့်ဝင်ရောက်မှု လုံခြုံရေးအသိပေးချက်ကို ကြည့်ရန် လိုပါသည်",
    "লগইন নিরাপত্তার একটি নোটিশ আপনার দেখা দরকার",
    "लगइन सुरक्षाको एउटा सूचना तपाईंले हेर्नुपर्छ",
  ),
};

export function sentence(type, lang) {
  const words = TYPES[type];
  return Object.hasOwn(words, lang) ? words[lang] : words.en;
}

// Alerts that are wrong once the moment has passed. A phone that is off longer never shows them.
export const LIFE_SECONDS = { clock_in: 3600, clock_out: 3600, passkey_today: 12 * 3600 };
