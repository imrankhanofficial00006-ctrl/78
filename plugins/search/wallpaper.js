// cr: Abdul MD
// talash/wallpaper — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "wallpaper",
    "wallpapers"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature wallpaper",
  "usage": ""
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/search/wallpaper", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/wallpaper.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
    try {
      const apiKey = global.apikey?.vxapi;
      const res = await fetch(`${global.web}/api/search/wallpaper?apikey=${apiKey}&query=${encodeURIComponent(text || '')}`);
      const json = await res.json();
  
      if (!json.status || !json.result || json.result.length === 0) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply(`❌ Wallpaper nahi mila${text ? ' untuk query: ' + text : ''}.`);
      }
  
      const randomWallpaper = json.result[Math.floor(Math.random() * json.result.length)];
      const imgUrl = randomWallpaper.image || randomWallpaper.url;
  
      if (!imgUrl) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply("❌ URL wallpaper ghalat hai.");
      }
  
      let caption = `🖼️ *HD WALLPAPER Talash*\n\n`;
      if (randomWallpaper.title) caption += `📌 *Unwan:* ${randomWallpaper.title}\n`;
      if (randomWallpaper.resolution) caption += `📐 *Resolusi:* ${randomWallpaper.resolution}\n`;
      if (randomWallpaper.category) caption += `🏷️ *Category:* ${randomWallpaper.category}\n`;
      if (randomWallpaper.source) caption += `🔗 *Sumber:* ${randomWallpaper.source}\n`;
      caption += `\n✨ *Wallhaven High Resolution Wallpapers*`;
  
      await conn.sendMessage(m.chat, {
        image: { url: imgUrl },
        caption: caption.trim()
      }, { quoted: m }).catch(() => m.reply(`Bhejne mein nakami hui media, ye linknya: ${imgUrl}`));
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Nakaam talash kar raha wallpaper: " + e.message);
    }
  };
  
  handler.help = ['wallpaper [query]'];
  handler.tags = ['search'];
  handler.command = /^(wallpaper|wallpapers)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
