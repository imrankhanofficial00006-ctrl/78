// cr: Abdul MD
// tools/obflua — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "obflua",
    "encodelua",
    "obfuscatelua"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature obflua",
  "usage": ".obflua (reply file / kode)"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/obflua", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/obflua.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let scriptCode = '';
          let originalName = 'script.lua';
  
          if (mime && (mime.includes('text') || mime.includes('octet-stream') || mime.includes('document'))) {
              let media = await q.download();
              scriptCode = media.toString('utf8');
              originalName = (q.msg || q).filename || 'script.lua';
          } else if (text) {
              scriptCode = text;
          } else {
              return m.reply(`🔒 *LUA CODE OBFUSCATOR*\n\nBalas file .lua ya ketik text kode script ke sath command: *${usedPrefix + command}*`);
          }
  
          if (!scriptCode.trim()) throw new Error("Kode script khali.");
  
          let form = new FormData();
          form.append('file', Buffer.from(scriptCode), { filename: originalName, contentType: 'text/plain' });
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/obflua?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              body: form,
              headers: form.getHeaders()
          });
  
          if (!res.ok) {
              let json = await res.json().catch(() => ({}));
              throw new Error(json.error || "Gagal mengobfuscate script.");
          }
  
          let obfBuffer = await res.buffer();
          let outName = originalName.replace(/\.lua$/i, '') + '_obfuscated.lua';
  
          let caption = `🔒 *OBFUSCATE SCRIPT Kamyab*\n\n`;
          caption += `📁 *File:* ${outName}\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await conn.sendMessage(m.chat, {
              document: obfBuffer,
              fileName: outName,
              mimetype: 'text/plain',
              caption: caption
          }, { quoted: m });
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Obfuscate Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['obflua (reply file / kode)', 'obfuscate (reply file)'];
  handler.tags = ['tools'];
  handler.command = /^(obflua|obfuscate|encodelua|obfuscatelua)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
