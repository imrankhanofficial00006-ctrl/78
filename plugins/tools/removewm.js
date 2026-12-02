// cr: Abdul MD
// tools/removewm — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "removewm",
    "hapuswm",
    "nowm"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature removewm",
  "usage": ".removewm (reply gambar)"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/removewm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/removewm.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!mime || !mime.startsWith('image/')) {
          return m.reply(`🧼 *REMOVE WATERMARK*\n\nBalas ya bhejein tasveer jo memiliki watermark ke sath command: *${usedPrefix + command}*`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let media = await q.download();
          if (!media) throw new Error("Download karne mein nakami hui tasveer.");
  
          let form = new FormData();
          form.append('file', media, { filename: 'image.png', contentType: mime });
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/removewm?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              body: form,
              headers: form.getHeaders()
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || "Gagal menghapus watermark.");
  
          let resultUrl = json.resultUrl;
          if (!resultUrl) throw new Error("Tasveer nateeja pembersihan watermark nahi mila.");
  
          let imgRes = await fetch(resultUrl);
          let imgBuffer = await imgRes.buffer();
  
          await conn.sendMessage(m.chat, {
              image: imgBuffer,
              caption: `🧼 *WATERMARK Kamyab Delete kiya gaya*\n\n✅ *Request by:* ${m.pushName || 'User'}`
          }, { quoted: m });
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *RemoveWM Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['removewm (reply gambar)', 'hapuswm (reply gambar)'];
  handler.tags = ['tools'];
  handler.command = /^(removewm|hapuswm|nowm)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
