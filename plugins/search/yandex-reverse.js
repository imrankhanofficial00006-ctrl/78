// cr: Abdul MD
// talash/yandex-reverse — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "yandexreverse",
    "yandex-reverse",
    "reverseimage"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature yandexreverse",
  "usage": ".yandexreverse <url/foto>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/search/yandex-reverse", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/yandex-reverse.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';
    let imageUrl = text;
  
    if (!imageUrl && !mime.startsWith('image/')) {
      return m.reply(`⚠️ *Format penggunaan:*\n• Reply karein/bhejein foto ke sath caption *${usedPrefix + command}*\n• Ya bhejein link tasveer: *${usedPrefix + command} https://example.com/image.jpg*`);
    }
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
    try {
      const apiKey = global.apikey?.vxapi;
      let json;
  
      if (mime.startsWith('image/')) {
        const media = await q.download?.();
        if (media) {
          const FormData = (await __hmImp("form-data")).default;
          const form = new FormData();
          form.append('file', media, { filename: 'search.jpg', contentType: mime });
  
          const res = await fetch(`${global.web}/api/search/yandex-reverse?apikey=${apiKey}`, {
            method: 'POST',
            body: form,
            headers: form.getHeaders()
          });
          json = await res.json();
        }
      } else {
        const res = await fetch(`${global.web}/api/search/yandex-reverse?apikey=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: imageUrl })
        });
        json = await res.json();
      }
  
      if (!json || !json.status || !json.result) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply("❌ Nakaam menemukan nateeja talash visual Yandex.");
      }
  
      const r = json.result;
      let output = `🔍 *YANDEX REVERSE IMAGE Talash*\n\n`;
  
      if (r.tags && r.tags.length > 0) {
        output += `🏷️ *Tag / Label Terkait:*\n${r.tags.slice(0, 6).map(t => '• ' + t).join('\n')}\n\n`;
      }
  
      if (r.sites && r.sites.length > 0) {
        output += `🌐 *Situs Serupa Mila:*\n`;
        r.sites.slice(0, 4).forEach((s, i) => {
          output += `*${i + 1}. ${s.title || 'Web Page'}*\n`;
          if (s.domain) output += `• 🌐 *Domain:* ${s.domain}\n`;
          if (s.url) output += `• 🔗 *Link:* ${s.url}\n`;
          output += `\n`;
        });
      }
  
      if (r.similar_images && r.similar_images.length > 0) {
        output += `🖼️ *Tasveer Serupa:*\n`;
        r.similar_images.slice(0, 3).forEach((img, i) => {
          output += `• [Tasveer ${i + 1}](${img.image_url}) (${img.width}x${img.height})\n`;
        });
        output += `\n`;
      }
  
      output += `✨ *Yandex Vision Visual Talash*`;
  
      await m.reply(output.trim());
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Nakaam melakukan reverse talash: " + e.message);
    }
  };
  
  handler.help = ['yandexreverse <url/foto>', 'reverseimage <url/foto>'];
  handler.tags = ['search'];
  handler.command = /^(yandexreverse|yandex-reverse|reverseimage)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
