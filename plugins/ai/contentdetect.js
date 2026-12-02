// cr: Abdul MD
// ai/contentdetect — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "contentdetect",
    "cekaiteki",
    "detectai"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature contentdetect",
  "usage": ".contentdetect <teks>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/contentdetect", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/contentdetect.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, usedPrefix, command, text }) => {
    try {
      const q = m.quoted ? m.quoted : m;
      const inputText = text || q.text;
      if (!inputText) return m.reply(`⚠️ Text likhein ya reply paigham jo chahte hain dicek apakah buatan AI ya manusia!\nMisaal: ${usedPrefix + command} Artificial Intelligence is the simulation of human intelligence...`);
      
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      
      const response = await fetch(`${global.web}/api/ai/contentdetect?apikey=${global.apikey?.vxapi}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: inputText,
          type: "text"
        })
      });
      const json = await response.json();
      
      if (!json.status || !json.result) {
        throw new Error(json.error || json.message || "Gagal mendeteksi teks");
      }
      
      let res = `🤖 *AI CONTENT DETECTOR*\n\n`;
      res += `*Text:* ${inputText.substring(0, 120)}${inputText.length > 120 ? '...' : ''}\n`;
      res += `*Persentase AI:* ${json.result.ai_probability ?? json.result.ai_score ?? json.result.ai_percentage ?? 0}%\n`;
      res += `*Persentase Manusia:* ${json.result.human_probability ?? json.result.human_score ?? json.result.human_percentage ?? 0}%\n`;
      res += `*Kesimpulan:* ${json.result.conclusion || json.result.verdict || 'Selesai dianalisis'}\n`;
      
      await m.reply(res.trim());
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Error: " + (e.message || e));
    }
  };
  
  handler.help = ["contentdetect <teks>"];
  handler.tags = ["ai", "tools"];
  handler.command = ["contentdetect", "cekaiteki", "detectai"];
  handler.limit = true;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
