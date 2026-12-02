// cr: Abdul MD
// main/language — satu file: metadata + kode feature (gabungan se engine2/plugins/main/language.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "lang",
    "language"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature lang (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/language", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/language.js'
  const __hmExports = {};
  const { getChatLanguage, setChatLanguage } = require("../../lib/ext/lib/translator.js");
  
  let handler = async (m, { args, usedPrefix, command }) => {
    const current = getChatLanguage(m.chat);
    const input = String(args[0] || '').toLowerCase();
  
    // 1. Dikhayein status agar nahi maujood hai argumen ya user mengetik status/check karein/check
    if (!input || /^(status|cek|check)$/i.test(input)) {
      return m.reply(
        `🌐 *Auto Translate Abdul MD*\n\n` +
        `Status / Status: *${current === 'en' ? 'English 🇬🇧' : 'Indonesia 🇮🇩'}*\n\n` +
        `Chunein bahasa / Choose language:\n` +
        `• ${usedPrefix + command} id — Indonesia 🇮🇩\n` +
        `• ${usedPrefix + command} en — English 🇬🇧\n` +
        `• ${usedPrefix + command} status — Status`
      );
    }
  
    // 2. Validasi input bahasa
    if (!['id', 'en'].includes(input)) {
      return m.reply(
        `❌ Bahasa / Language nahi tersedia.\n\n` +
        `Pilihan / Available:\n` +
        `• ${usedPrefix + command} id — Indonesia 🇮🇩\n` +
        `• ${usedPrefix + command} en — English 🇬🇧`
      );
    }
  
    // 3. Save karein settings bahasa
    setChatLanguage(m.chat, input);
  
    // 4. Bhejein respon sesuai bahasa jo dipilih
    if (input === 'en') {
      return m.reply(
        `🇬🇧 *Auto Translate: ON*\n\n` +
        `Bahasa tabdeel kiya gaya ke *English*.\n` +
        `Language changed to *English*.\n\n` +
        `Sab paigham plugin Abdul MD akan automatic diterjemahkan ke English.\n` +
        `All Abdul MD plugin paighamat will be automatically translated to English.\n\n` +
        `Istemal karein *${usedPrefix + command} id* ke liye wapis ke Indonesia.\n` +
        `Use *${usedPrefix + command} id* to switch back to Indonesian.`,
        null,
        { __noTranslate: true }
      );
    }
  
    return m.reply(
      `🇮🇩 *Auto Translate: OFF*\n\n` +
      `Bahasa tabdeel kiya gaya ke *Indonesia*.\n` +
      `Language changed to *Indonesian*.\n\n` +
      `Paigham plugin wapis menggunakan bahasa Indonesia.\n` +
      `Plugin paighamat are now displayed in Indonesian.`,
      null,
      { __noTranslate: true }
    );
  };
  
  handler.help = ['lang <id|en>', 'language <id|en>'];
  handler.tags = ['main'];
  handler.command = /^(lang|language)$/i;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
