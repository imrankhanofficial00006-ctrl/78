// cr: Abdul MD
// tools/rusuhpanel — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "rusuhpanel",
    "spampanel",
    "masscreatepanel"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature rusuhpanel",
  "usage": ".rusuhpanel <params>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/rusuhpanel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/rusuhpanel.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text || !text.includes('|')) {
          return m.reply(`💥 *RUSUH PANEL (PTERODACTYL MASS CREATE)*\n\nFormat:\n*${usedPrefix + command} jumlah|naam|namaserver|egg|nestid|locationid|domain|apiptla|apiptlc|ram*\n\nMisaal:\n${usedPrefix + command} 5|user|srv|15|5|1|https://panel.com|ptla_xxx|ptlc_xxx|1gb`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          m.reply("⏳ Bana raha server massal di Pterodactyl panel... Meherbani kar ke intezar karein.");
  
          let parts = text.split('|').map(s => s.trim());
          if (parts.length < 10) throw new Error("Format parameter kurang lengkap (10 parameter wajib dipisah garis lurus |)");
  
          let [jumlah, nama, namaserver, egg, nestid, locationid, domain, apiptla, apiptlc, ram] = parts;
  
          let apiKey = global.apikey?.vxapi;
          let queryParams = new URLSearchParams({
              apikey: apiKey,
              jumlah, nama, namaserver, egg, nestid, locationid, domain, apiptla, apiptlc, ram
          });
  
          let res = await fetch(`${global.web}/api/tools/rusuhpanel?${queryParams.toString()}`);
          let json = await res.json();
  
          if (!json.status) throw new Error(json.error || json.message || "Gagal membuat server di panel.");
  
          let data = json.data || json.result || json;
          let caption = `💥 *RUSUH PANEL Kamyab*\n\n`;
          caption += `🌐 *Domain:* ${domain}\n`;
          caption += `📊 *Jumlah Banaya gaya:* ${jumlah}\n`;
          caption += `💾 *RAM:* ${ram}\n`;
          caption += "\`\`\`" + JSON.stringify(data, null, 2, null, 2).slice(0, 2000) + "\`\`\`\n\n";
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Rusuh Panel Gagal*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['rusuhpanel <params>'];
  handler.tags = ['tools'];
  handler.command = /^(rusuhpanel|spampanel|masscreatepanel)$/i;
  handler.owner = true;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
