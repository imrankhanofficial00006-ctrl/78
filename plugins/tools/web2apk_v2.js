// cr: Abdul MD
// tools/web2apk_v2 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "web2apk_v2",
    "web2apkv2",
    "fastapk"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature web2apk_v2",
  "usage": ".web2apk_v2 <url>|<nama app>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/web2apk_v2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/web2apk_v2.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text || !text.includes('|')) {
          return m.reply(`📱 *FAST WEB TO APK (v2)*\n\nFormat: *${usedPrefix + command} <url>|<naam app>*\nMisaal:\n${usedPrefix + command} https://google.com|GoogleApp`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let [url, name] = text.split('|').map(s => s.trim());
          if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
  
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/web2apk_v2?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url, name })
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || "Gagal menginisiasi build APK.");
  
          let data = json.result || {};
          let caption = `📱 *BUILD APK DIMULAI (v2)*\n\n`;
          caption += `📛 *Naam App:* ${data.app_name || name}\n`;
          caption += `🆔 *Build ID:* ${data.build_id || '-'}\n`;
          caption += `🔗 *Status URL:* ${data.status_url || '-'}\n\n`;
          caption += `💡 *Cara Check karein:* Istemal karein command *${usedPrefix}apkdownload ${data.build_id}* baad 1-2 minute.\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Web2APK v2 Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['web2apk_v2 <url>|<nama app>', 'fastapk <url>|<nama app>'];
  handler.tags = ['tools'];
  handler.command = /^(web2apk_v2|web2apkv2|fastapk)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
