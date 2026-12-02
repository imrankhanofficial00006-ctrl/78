// cr: Abdul MD
// ai/gptprompt — satu file: metadata + kode feature (gabungan se engine1/plugins/ai/gptprompt.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "gpts",
  "command": [
    "gpts",
    "aichat"
  ],
  "category": "ai",
  "desc": "Chat ke sath AI menggunakan persona custom (Style Ai Abdul MD ✨)",
  "usage": ".gptprompt prompt | teks",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/gptprompt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gptprompt.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios');
  
  const pluginConfig = {
      name: ['gptprompt'],
      alias: ['gpts', 'aichat'],
      category: 'ai',
      description: 'Chat ke sath AI menggunakan persona custom (Style Ai Abdul MD ✨)',
      usage: '.gptprompt prompt | text',
      example: '.gptprompt Seolah kamu Ai Abdul MD | Halo~',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, context) {
      const { sock } = context;
      const prefix = m.prefix || '.';
      const command = m.command || 'gptprompt';
  
      let text = m.text || "";
  
      // 🌸 Validasi awal
      if (!text) {
          return m.reply(
  `🌸 *Ai Abdul MD says~* ✨
  
  "Hmm? Aap manggil main tapi nggak kasih paigham? Nakal ya~"
  
  📌 *Istemal ki misaal:*
  \`${prefix + command} Seolah aap Ai Abdul MD | Halo~\``
          );
      }
  
      // 🌸 Split prompt & isi
      let [prompt, isi] = text.split('|').map(v => v.trim());
  
      if (!prompt || !isi) {
          return m.reply(
  `🌸 *Eh eh~ intezar karein dulu!* 💫
  
  Formatnya abhi bhi kurang lengkap loh!
  
  📌 *Istemal karein seperti ye:*
  \`${prefix + command} prompt | paigham\`
  
  ✨ *Misaal:*
  \`${prefix + command} Jadi idol imut | Halo aap dobara apa?\``
          );
      }
  
      try {
          m.react('🌸');
  
          // 🌐 API naya
          let api = `https://api-faa.my.id/faa/gpt-promt?prompt=${encodeURIComponent(prompt)}&text=${encodeURIComponent(isi)}`;
          const { data } = await axios.get(api);
  
          if (!data.status) {
              throw new Error('AI dobara capek... koshish karein dobara baad mein ya 😢');
          }
  
          const result = data.result.trim();
  
          // 🌸 Template paigham Ai Abdul MD
          const finalText =
  `╭━━━『 🌸 *Ai Abdul MD Chat* 🌸 』━━━
  │
  │ 💬 *Aap bilang:*
  │ ${isi}
  │
  │ ✨ *Ai menjawab:*
  │ ${result}
  │
  ╰━━━━━━━━━━━━━━━━━━━
  
  💖 *"Main akan selalu bersinar sirf untukmu~"* ✨`;
  
          await sock.sendMessage(m.chat, {
              text: finalText,
              contextInfo: {
              }
          }, { quoted: m });
  
          m.react('✨');
  
      } catch (e) {
          console.error(e);
          m.react('❌');
  
          return m.reply(
  `🌸 *Gomen ne...* 😭💔
  
  Sepertinya Ai dobara kehilangan sinarnya...
  
  📌 *Error:*
  \`${e.message}\`
  
  💡 Koshish karein dobara ya baad mein~ main pasti wapis bersinar ✨`
          );
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
