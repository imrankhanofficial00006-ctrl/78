// cr: Abdul MD
// tools/compressphoto — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "compressphoto",
    "compressimg",
    "tinypng",
    "kompresfoto"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature compressphoto",
  "usage": ".compressphoto (reply gambar)"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/compressphoto", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/compressphoto.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!mime || !mime.startsWith('image/')) {
          return m.reply(`🗜️ *COMPRESS Photo (TINYPNG LOSSLESS)*\n\nBalas ya bhejein tasveer jo chahte hain dikompres ke sath command: *${usedPrefix + command}*`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let media = await q.download();
          if (!media) throw new Error("Download karne mein nakami hui tasveer.");
  
          let ext = mime.split('/')[1] || 'png';
          let form = new FormData();
          form.append('file', media, { filename: `image.${ext}`, contentType: mime });
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/compressphoto?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              body: form,
              headers: form.getHeaders()
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || json.detail || "Gagal mengompres gambar.");
  
          let data = json.result || {};
          let originalSize = (data.original_size_bytes / 1024).toFixed(2) + ' KB';
          let compressedSize = (data.compressed_size_bytes / 1024).toFixed(2) + ' KB';
  
          let caption = `🗜️ *KOMPRESI Tasveer Kamyab*\n\n`;
          caption += `📦 *Ukuran Awal:* ${originalSize}\n`;
          caption += `📉 *Ukuran Akhir:* ${compressedSize}\n`;
          caption += `💡 *Hemat:* ${data.ratio_saved || '-'}\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          if (data.url) {
              let imgRes = await fetch(data.url);
              let imgBuffer = await imgRes.buffer();
              await conn.sendMessage(m.chat, {
                  image: imgBuffer,
                  caption: caption
              }, { quoted: m });
          } else {
              await m.reply(caption);
          }
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Kompres Foto Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['compressphoto (reply gambar)', 'compressimg (reply gambar)'];
  handler.tags = ['tools'];
  handler.command = /^(compressphoto|compressimg|tinypng|kompresfoto)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
