// cr: Abdul MD
// maker/lobbyff — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "lobbyff"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature lobbyff",
  "usage": ".lobbyff <nama>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/lobbyff", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/lobbyff.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      try {
          const API_KEY = global.apikey?.vxapi;
          if (!API_KEY || API_KEY === "MASUKAN_API_KEY_KAMU_DISINI") {
              return m.reply("❌ API Key Haimiya API abhi nahi dikonfigurasi di config.js!");
          }
  
          if (!text) {
              return m.reply(`🎮 *Fake Lobby Free Fire*\n\nIstemal ka tareeqa:\n${usedPrefix + command} <naam>\n\nMisaal:\n${usedPrefix + command} Haimiya`);
          }
  
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          const apiUrl = `${global.web}/api/maker/fakelobbyff?apikey=${global.apikey?.vxapi}&nama=${encodeURIComponent(text.trim())}`;
  
          const response = await fetch(apiUrl);
          if (!response.ok) {
              let errJson = await response.json().catch(() => ({}));
              throw new Error(errJson.error || errJson.message || `Status HTTP ${response.status}`);
          }
  
          const buffer = await response.arrayBuffer();
          if (response.headers.get('content-type')?.includes('application/json')) {
              let errJson = JSON.parse(Buffer.from(buffer).toString());
              throw new Error(errJson.error || errJson.message || 'Gagal membuat fake lobby');
          }
  
          await conn.sendFile(m.chat, Buffer.from(buffer), 'lobbyff.jpg', `🎮 *Fake Lobby Free Fire*\n\n👤 Naam: ${text}\n✨ Request by: ${m.pushName || 'User'}`, m);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error('LobbyFF Error:', e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ Nakaam bana raha fake lobby: ${e.message || e}`);
      }
  };
  
  handler.help = ['lobbyff <nama>'];
  handler.tags = ['maker'];
  handler.command = /^(lobbyff)$/i;
  handler.limit = true;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
