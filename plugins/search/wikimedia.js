// cr: Abdul MD
// talash/wikimedia — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "wikimedia"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature wikimedia",
  "usage": ".wikimedia <query>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/search/wikimedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/wikimedia.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`⚠️ *Daalein kata key talash Wikimedia!*\nMisaal: ${usedPrefix + command} Monas Jakarta`);
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
    try {
      const apiKey = global.apikey?.vxapi;
      const res = await fetch(`${global.web}/api/search/wikimedia?apikey=${apiKey}&query=${encodeURIComponent(text)}`);
      const json = await res.json();
  
      if (!json.status || !json.result || json.result.length === 0) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply(`❌ Tasveer nahi mila di Wikimedia ke liye: "${text}"`);
      }
  
      const randomImg = json.result[Math.floor(Math.random() * json.result.length)];
      const imgUrl = randomImg.image || randomImg.url;
  
      let caption = `🖼️ *WIKIMEDIA COMMONS Talash*\n\n`;
      caption += `📌 *Unwan:* ${randomImg.title || text}\n`;
      if (randomImg.author) caption += `👤 *Author:* ${randomImg.author}\n`;
      if (randomImg.source) caption += `🔗 *Sumber:* ${randomImg.source}\n`;
      caption += `\n✨ *Wikimedia Commons Open Media*`;
  
      await conn.sendMessage(m.chat, {
        image: { url: imgUrl },
        caption: caption.trim()
      }, { quoted: m }).catch(() => m.reply(`Bhejne mein nakami hui media, ye linknya: ${imgUrl}`));
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Nakaam talash kar raha di Wikimedia: " + e.message);
    }
  };
  
  handler.help = ['wikimedia <query>'];
  handler.tags = ['search'];
  handler.command = /^(wikimedia)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
