// cr: Abdul MD
// tools/cektri — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cektri2",
    "triinfo"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cektri2",
  "usage": ".cektri <nomor>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/cektri", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cektri.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`Misaal: ${usedPrefix + command} 089512345678`);
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let apiKey = global.apikey?.vxapi;
          let res = await fetch(`${global.web}/api/tools/cekkartutri?apikey=${apiKey}&nomor=${encodeURIComponent(text.replace(/\D/g, ''))}`);
          let json = await res.json();
          if (!json.status) throw new Error(json.error || "Gagal cek kartu Tri");
          let caption = `📱 *INFO KARTU TRI*\n\n${JSON.stringify(json.data || json.result || json, null, 2)}`;
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          m.reply(`❌ Error: ${e.message}`);
      }
  };
  
  handler.help = ['cektri <nomor>'];
  handler.tags = ['tools'];
  handler.command = /^(cektri2|triinfo)$/i;
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
