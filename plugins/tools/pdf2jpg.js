// cr: Abdul MD
// tools/pdf2jpg — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "pdf2jpg"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature pdf2jpg",
  "usage": ".pdf2jpg (reply pdf)"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/pdf2jpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/pdf2jpg.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!mime || (!mime.includes('pdf') && !mime.includes('document'))) {
          return m.reply(`📄 *PDF TO JPG CONVERTER*\n\nBalas file dokumen PDF ke sath command: *${usedPrefix + command}*\n\nOpsi DPI:\n*${usedPrefix + command} 300* (Kualitas tinggi 300 DPI)`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          m.reply("⏳ Mengonversi tamam halaman PDF menjadi file tasveer JPG... Meherbani kar ke intezar karein.");
  
          let media = await q.download();
          if (!media) throw new Error("Download karne mein nakami hui berkas PDF.");
  
          let dpi = text && text.trim() === '300' ? '300' : '150';
  
          let form = new FormData();
          form.append('file', media, { filename: 'document.pdf', contentType: 'application/pdf' });
          form.append('dpi', dpi);
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/pdf2jpg?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              body: form,
              headers: form.getHeaders()
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || json.detail || "Gagal mengonversi PDF ke JPG.");
  
          let result = json.result || {};
          let downloadUrl = result.download_url;
          if (!downloadUrl) throw new Error("Link unduhan file ZIP nahi mila.");
  
          let caption = `📄 *PDF TO JPG Kamyab*\n\n`;
          caption += `📁 *File Asal:* ${result.original_file || 'document.pdf'}\n`;
          caption += `🔍 *DPI:* ${result.dpi_applied || dpi}\n`;
          caption += `🔗 *Download Link:* ${downloadUrl}\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          let zipRes = await fetch(downloadUrl);
          let zipBuffer = await zipRes.buffer();
  
          await conn.sendMessage(m.chat, {
              document: zipBuffer,
              fileName: (result.original_file || 'document').replace(/\.pdf$/i, '') + '_jpg.zip',
              mimetype: 'application/zip',
              caption: caption
          }, { quoted: m });
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *PDF2JPG Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['pdf2jpg (reply pdf)', 'pdf2image (reply pdf)'];
  handler.tags = ['tools'];
  handler.command = /^(pdf2jpg|pdf2image|pdftojpg|pdf2img)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
