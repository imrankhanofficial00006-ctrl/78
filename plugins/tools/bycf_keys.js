// cr: Abdul MD
// tools/bycf_keys — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bycf_keys",
    "bycfkeys"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bycf_keys",
  "usage": ".bycf_keys"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/bycf_keys", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/bycf_keys.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn }) => {
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let apiKey = global.apikey?.vxapi;
          let res = await fetch(`${global.web}/api/tools/bycf_keys?apikey=${apiKey}`);
          let json = await res.json();
  
          let txt = `🔑 *BYCF AVAILABLE KEYS*\n\n`;
          txt += "\`\`\`" + JSON.stringify(json.keys || json.nateeja || json, null, 2, null, 2) + "\`\`\`\n\n";
          txt += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(txt);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          m.reply(`❌ Error: ${e.message}`);
      }
  };
  
  handler.help = ['bycf_keys'];
  handler.tags = ['tools'];
  handler.command = /^(bycf_keys|bycfkeys)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
