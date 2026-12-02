// cr: Abdul MD
// fun/haruskah — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/haruskah.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "haruskah",
  "command": [
    "haruskah",
    "harus",
    "should"
  ],
  "category": "fun",
  "desc": "Tanya bot haruskah sesuatu",
  "usage": ".haruskah <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/haruskah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haruskah.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'haruskah',
      alias: ['harus', 'should'],
      category: 'fun',
      description: 'Tanya bot haruskah sesuatu',
      usage: '.haruskah <sawal>',
      example: '.haruskah aku menyatakan cinta?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Ya, harus!',
      'Tidak usah.',
      'Hmm, terserah kamu sih.',
      'Harus banget! Jangan ragu!',
      'Nggak harus juga.',
      'Kalau menurutmu perlu, lakukan!',
      'Pikir dulu baik-baik.',
      'Harus! Sekarang!',
      'Jangan, mending tunggu dulu.',
      'Harus, tapi hati-hati.',
      'Nggak harus, tapi boleh.',
      'Wajib!',
      'Hmm, skip aja deh.',
      'Lakukan kalau sudah yakin.',
      'Harus, demi masa depanmu!',
      'Nggak harus, santai aja.',
      'Go for it!',
      'Jangan buru-buru, pikir lagi.',
      'Tentu harus!',
      'Lihat situasinya dulu.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`⚖️ *ʜᴀʀᴜsᴋᴀʜ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .haruskah main menyatakan cinta?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
