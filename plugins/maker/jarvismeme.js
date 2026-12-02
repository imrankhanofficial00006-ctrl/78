// cr: Abdul MD
// maker/jarvismeme — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "jarvismeme",
    "meme_jarvis"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature jarvismeme",
  "usage": ".jarvismeme <teks>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/jarvismeme", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/jarvismeme.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, usedPrefix, command, args }) => {
      try {
          let text = args.join(' ');
          if (!text) return m.reply(`⚠️ Text likhein ke liye meme Jarvis!\nMisaal: ${usedPrefix + command} Jarvis, delete karein sejarah internet main`);
  
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          const apiUrl = `${global.web}/api/maker/jarvismeme?apikey=${global.apikey?.vxapi}&text=${encodeURIComponent(text)}`;
  
          let res = await fetch(apiUrl);
          if (!res.ok) {
              let errJson = await res.json().catch(() => ({}));
              throw new Error(errJson.message || errJson.error || `HTTP ${res.status}`);
          }
  
          let buffer = await res.arrayBuffer();
          if (res.headers.get('content-type')?.includes('application/json')) {
              let errJson = JSON.parse(Buffer.from(buffer).toString());
              throw new Error(errJson.message || errJson.error || 'Gagal memproses meme');
          }
  
          await conn.sendFile(m.chat, Buffer.from(buffer), 'jarvismeme.png', `Jarvis, laksanakan! 🤖`, m);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          console.error(e);
          m.reply("❌ Error: " + (e.message || e));
      }
  };
  
  handler.help = ["jarvismeme <teks>"];
  handler.command = ["jarvismeme", "meme_jarvis"];
  handler.tags = ["maker"];
  handler.limit = true;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
