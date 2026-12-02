// cr: Abdul MD
// ai/img2video-v2 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "img2video-v2",
    "img2videov2",
    "i2v-v2",
    "i2vv2"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature img2video-v2",
  "usage": ".img2video-v2 <prompt>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/img2video-v2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/img2video-v2.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  let isProcessing = {};
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';
    if (!/image/.test(mime)) {
      return m.reply(`⚠️ Bhejein/reply sebuah tasveer ke sath caption:\n${usedPrefix + command} <prompt animasi>\n\nMisaal:\n${usedPrefix + command} make camera zoom in smoothly --filter cyberpunk`);
    }
    
    const API_KEY = global.apikey?.vxapi;
    if (!API_KEY || API_KEY === "MASUKAN_API_KEY_KAMU_DISINI") {
      return m.reply("❌ API Key Haimiya API abhi nahi dikonfigurasi di config.js!");
    }
    
    if (isProcessing[m.sender]) {
      return m.reply('⏳ Aap abhi bhi memiliki antrean Img2Video V2 jo process ho raha hai. Meherbani kar ke intezar karein!');
    }
    
    try {
      isProcessing[m.sender] = true;
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      
      let imageBuffer = await q.download();
      if (!imageBuffer) throw new Error("Download karne mein nakami hui tasveer.");
      
      m.reply("🎬 Ho raha memproses animasi video ke sath AI Wan2.2 & SVD... Meherbani kar ke intezar karein (estimasi 30-90 second).");
      
      let filter = 'none';
      let promptText = text || 'smooth cinematic motion, high quality';
      if (text && text.includes('--filter')) {
        const parts = text.split('--filter');
        promptText = parts[0].trim();
        filter = parts[1].trim().split(' ')[0] || 'none';
      }
      
      let formData = new FormData();
      formData.append('file', imageBuffer, {
        filename: `image_${Date.now()}.jpg`,
        contentType: 'image/jpeg'
      });
      
      const url = `${global.web}/api/ai/img2video-v2?apikey=${API_KEY}&prompt=${encodeURIComponent(promptText)}&filter=${encodeURIComponent(filter)}`;
      const response = await axios.post(url, formData, {
        headers: formData.getHeaders(),
        timeout: 180000
      });
      
      const data = response.data;
      if (!data.status) {
        throw new Error(data.error || data.detail || data.message || "Gagal memproses video.");
      }
      
      let videoUrl = data.result?.video_url || data.result?.video || data.result?.url || data.data?.video_url || data.data?.video || data.data?.url || data.video_url || data.result || data.data;
      if (typeof videoUrl === 'object' && videoUrl !== null) {
        videoUrl = videoUrl.video_url || videoUrl.url || videoUrl.video || JSON.stringify(videoUrl);
      }
      
      if (typeof videoUrl === 'string' && videoUrl.startsWith('http')) {
        await conn.sendMessage(m.chat, {
          video: { url: videoUrl },
          caption: `🎬 *Img2Video V2 (Wan2.2)*\n\n📝 *Prompt:* ${promptText}\n🎨 *Filter:* ${filter}\n⏱️ *Waqt:* ${data.result?.execution_time || data.data?.execution_time || 'Selesai'}`
        }, { quoted: m }).catch(e => m.reply("Nakaam bhej raha media, ye linknya: " + videoUrl));
        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } else {
        throw new Error("Format URL video ghalat hai se server.");
      }
    } catch (e) {
      console.error('Img2Video V2 Error:', e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply(`❌ Error: ${e.response?.data?.error || e.message || "Gagal memproses video."}`);
    } finally {
      delete isProcessing[m.sender];
    }
  };
  
  handler.help = ["img2video-v2 <prompt>", "i2v-v2 <prompt>"];
  handler.premium = true;
  handler.command = ["img2video-v2", "img2videov2", "i2v-v2", "i2vv2"];
  handler.tags = ["ai"];
  handler.limit = 5;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
