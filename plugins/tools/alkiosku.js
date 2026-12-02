// cr: Abdul MD
// tools/alkiosku — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "alkiosku",
    "kioskudigital"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature alkiosku",
  "usage": ".alkiosku <email>|<pass>|<amount>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/alkiosku", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/alkiosku.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text || !text.includes('|')) {
          return m.reply(`🏪 *ALKIOSKU AUTOMATION*\n\nFormat: *${usedPrefix + command} <email>|<password>|<amount>*\nMisaal:\n${usedPrefix + command} akun@mail.com|Pass123!|10`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let [email, password, amount] = text.split('|').map(s => s.trim());
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/alkiosku?apikey=${apiKey}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&amount=${encodeURIComponent(amount || '1')}`;
  
          let res = await fetch(apiUrl);
          let json = await res.json();
  
          if (!json.status) throw new Error(json.error || json.message || "Gagal memproses request Alkiosku.");
  
          let caption = `🏪 *ALKIOSKU Kamyab*\n\n`;
          caption += "\`\`\`" + JSON.stringify(json.nateeja || json.data || json, null, 2, null, 2) + "\`\`\`\n\n";
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Alkiosku Gagal*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['alkiosku <email>|<pass>|<amount>'];
  handler.tags = ['tools'];
  handler.command = /^(alkiosku|kioskudigital)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
