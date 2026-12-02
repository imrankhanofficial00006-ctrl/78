// cr: Abdul MD
// tools/hd3 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "hd3",
    "remini3",
    "superhd",
    "hdv3"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature hd3",
  "usage": ".hd3 (reply gambar)"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/hd3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/hd3.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!mime || !mime.startsWith('image/')) {
          return m.reply(`✨ *SUPER HD ENHANCER (v3 - Deep Vision)*\n\nBalas ya bhejein tasveer ke sath command: *${usedPrefix + command}*`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          m.reply("⏳ Memproses Super HD tasveer... Meherbani kar ke intezar karein.");
  
          let media = await q.download();
          if (!media) throw new Error("Download karne mein nakami hui tasveer.");
  
          let scale = text && text.trim() === '4' ? '4' : '2';
  
          let form = new FormData();
          form.append('file', media, { filename: 'image.jpg', contentType: mime });
          form.append('scale', scale);
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/hd3?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              body: form,
              headers: form.getHeaders()
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || "Gagal memproses Super HD gambar.");
  
          let upscaledUrl = json.result?.upscaled_url;
          if (!upscaledUrl) throw new Error("URL tasveer Super HD nahi mila.");
  
          let imgRes = await fetch(upscaledUrl);
          let imgBuffer = await imgRes.buffer();
  
          let caption = `✨ *SUPER HD ENHANCER (v3 - ${json.result?.scale_applied || '2x'})*\n\n`;
          caption += `⚙️ *Engine:* Deep Vision HD\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await conn.sendMessage(m.chat, {
              image: imgBuffer,
              caption: caption
          }, { quoted: m });
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *HD3 Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['hd3 (reply gambar)', 'remini3 (reply gambar)', 'superhd (reply gambar)'];
  handler.tags = ['tools'];
  handler.command = /^(hd3|remini3|superhd|hdv3)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
