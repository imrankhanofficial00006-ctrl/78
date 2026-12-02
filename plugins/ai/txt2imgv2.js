// cr: Abdul MD
// ai/txt2imgv2 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "txt2imgv2"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature txt2imgv2",
  "usage": ".txt2imgv2 <prompt>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/txt2imgv2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/txt2imgv2.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, usedPrefix, command, text }) => {
    try {
      if (!text) return m.reply(`⚠️ Daalein prompt tasveer!\nMisaal: ${usedPrefix + command} aesthetic anime landscape --style painted-anime\n\nStyle tersedia: cinematic, painted-anime, digital-painting, concept-art, cyberpunk, 3d-render, casual-photo, traditional-japanese, none`);
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      
      let style = 'cinematic';
      let promptText = text;
      if (text.includes('--style')) {
        const parts = text.split('--style');
        promptText = parts[0].trim();
        style = parts[1].trim().split(' ')[0] || 'cinematic';
      }
  
      const response = await fetch(`${global.web}/api/ai/txt2imgv2?apikey=${global.apikey?.vxapi}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, style: style })
      });
      const json = await response.json();
      
      let imgUrl = Array.isArray(json.result) ? json.result[0] : (json.result?.image || json.result?.url || json.result || json.data?.[0] || json.data?.url || json.data);
      if (typeof imgUrl === 'object' && imgUrl !== null) {
        imgUrl = imgUrl.url || imgUrl.image || JSON.stringify(imgUrl);
      }
      
      if (json.status && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
        await conn.sendMessage(m.chat, {
          image: { url: imgUrl },
          caption: `✅ *Txt2Img V2 Kamyab!*\n📝 *Prompt:* ${promptText}\n🎨 *Style:* ${style}`
        }, { quoted: m }).catch(e => m.reply("Nakaam bhej raha media, ye linknya: " + imgUrl));
        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } else {
        throw new Error(json.error || json.message || "Gagal menghasilkan gambar dari teks");
      }
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Error: " + (e.message || e));
    }
  };
  
  handler.help = ["txt2imgv2 <prompt>"];
  handler.premium = true;
  handler.command = ["txt2imgv2"];
  handler.tags = ["ai"];
  handler.limit = 2;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
