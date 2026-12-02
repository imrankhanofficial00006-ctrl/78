// cr: Abdul MD
// tools/genius — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "genius",
    "geniuslyrics"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature genius",
  "usage": ".genius <query>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/genius", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/genius.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`⚠️ *Daalein unwan gana ya lirik Genius!*\nMisaal: ${usedPrefix + command} Bohemian Rhapsody`);
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
    try {
      const apiKey = global.apikey?.vxapi;
      const res = await fetch(`${global.web}/api/tools/genius?apikey=${apiKey}&query=${encodeURIComponent(text)}`);
      const json = await res.json();
  
      const songs = json.result || [];
      if (!json.status || !songs.length) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply(`❌ Gana nahi mila di Genius ke liye: "${text}"`);
      }
  
      const list = songs.slice(0, 5);
      let output = `🎵 *GENIUS MUSIC Talash*\n🔍 *Query:* ${text}\n\n`;
  
      list.forEach((s, i) => {
        output += `*${i + 1}. ${s.title || '-' }*\n`;
        if (s.artist) output += `• 👤 *Artis:* ${s.artist}\n`;
        if (s.url) output += `• 🔗 *Lirik Lengkap:* ${s.url}\n`;
        output += `\n`;
      });
  
      output += `✨ *Genius Lyrics Knowledge Gateway*`;
  
      const firstHeader = list.find(s => s.header_image_url)?.header_image_url;
      if (firstHeader) {
        await conn.sendMessage(m.chat, {
          image: { url: firstHeader },
          caption: output.trim()
        }, { quoted: m }).catch(() => m.reply(output.trim()));
      } else {
        await m.reply(output.trim());
      }
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Nakaam talash kar raha di Genius: " + e.message);
    }
  };
  
  handler.help = ['genius <query>'];
  handler.tags = ['tools', 'search'];
  handler.command = /^(genius|geniuslyrics)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
