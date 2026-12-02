// cr: Abdul MD
// ai/img2video — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "img2video",
    "image2video",
    "i2v",
    "imganim"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature img2video",
  "usage": ".img2video <prompt>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/img2video", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/img2video.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const axios = __hmDef(require("axios"));
  
  let isProcessing = {};
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';
    if (!/image/.test(mime)) {
      return m.reply(`⚠️ *Format Ghalat!* Bhejein ya reply karein tasveer ke sath prompt animasi.\n\nMisaal:\n*${usedPrefix + command} make the tasveer live and real*`);
    }
    if (!text) {
      return m.reply(`⚠️ *Prompt dibutuhkan!*\n\nMisaal:\n*${usedPrefix + command} make the tasveer real and live*`);
    }
  
    const API_KEY = global.apikey?.vxapi;
    if (!API_KEY || API_KEY === "MASUKAN_API_KEY_KAMU_DISINI") {
      return m.reply("❌ API Key Haimiya API abhi nahi dikonfigurasi di config.js!");
    }
  
    if (isProcessing[m.sender]) {
      return m.reply('⏳ Aap abhi bhi memiliki antrean Img2Video jo process ho raha hai. Meherbani kar ke intezar karein!');
    }
  
    try {
      isProcessing[m.sender] = true;
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => {});
      m.reply("⏳ *Sedang memproses animasi video AI...*\n_Mohon bersabar, proses render butuh waktu 1 - 2 menit._");
  
      let imageBuffer = await q.download();
      if (!imageBuffer) throw new Error("Download karne mein nakami hui tasveer jo bheja gaya.");
  
      let formData = new FormData();
      formData.append('file', imageBuffer, {
        filename: `img2vid_${Date.now()}.jpg`,
        contentType: 'image/jpeg'
      });
  
      const createUrl = `${global.web}/api/ai/img2video?apikey=${API_KEY}&prompt=${encodeURIComponent(text.trim())}`;
      const response = await axios.post(createUrl, formData, {
        headers: formData.getHeaders(),
        timeout: 120000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });
  
      const resData = response?.data;
      if (!resData || !resData.status) {
        throw new Error(resData?.error || resData?.message || 'Gagal memulai proses render video AI.');
      }
  
      let videoUrl = resData.result?.video_url || resData.result?.video || resData.video_url || resData.data?.video_url;
      let taskId = resData.result?.task_id || resData.data?.task_id;
  
      if (!videoUrl && taskId) {
        // Intezar karein 45 second awal render Vidu AI agar nahi spam endpoint
        await new Promise(resolve => setTimeout(resolve, 45000));
  
        const maxPoll = 12; // 12 x 10 second = 120 second (total intezar karein 165 second)
        for (let i = 0; i < maxPoll; i++) {
          try {
            const pollRes = await axios.post(
              `${global.web}/api/ai/img2video?apikey=${API_KEY}`,
              { task_id: taskId },
              { timeout: 30000 }
            ).catch(async () => {
              return await axios.get(
                `${global.web}/api/ai/img2video?apikey=${API_KEY}&task_id=${encodeURIComponent(taskId)}`,
                { timeout: 30000 }
              );
            });
            const pollData = pollRes?.data;
            if (pollData?.status && (pollData?.result?.video_url || pollData?.data?.video_url)) {
              videoUrl = pollData.result?.video_url || pollData.data?.video_url;
              break;
            }
            if (pollData?.status === false && pollData?.error) {
              throw new Error(pollData.error);
            }
          } catch (pe) {
            if (pe.message && !pe.message.includes('timeout') && !pe.message.includes('ECONNRESET')) {
              throw pe;
            }
          }
          await new Promise(resolve => setTimeout(resolve, 10000));
        }
      }
  
      if (!videoUrl) {
        throw new Error("Video khatam diproses ya melebihi limit waqt intezar karein. Meherbani kar ke dobara koshish karein.");
      }
  
      await conn.sendMessage(m.chat, {
        video: { url: videoUrl },
        mimetype: 'video/mp4',
        caption: `🎬 *IMG2VIDEO AI*\n\n📝 *Prompt:* ${text.trim()}\n✨ *Request by:* ${m.pushName || 'User'}`
      }, { quoted: m }).catch(e => m.reply("Nakaam bhej raha video, ye linknya: " + videoUrl));
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
    } catch (err) {
      console.error('[Img2Video Error]', err);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
      let errMsg = err.response?.data?.error || err.response?.data?.detail || err.message || 'Terjadi kesalahan pada server AI';
      m.reply(`❌ *Error:* ${errMsg}`);
    } finally {
      delete isProcessing[m.sender];
    }
  };
  
  handler.help = ['img2video <prompt>'];
  handler.tags = ['ai'];
  handler.command = /^(img2video|image2video|i2v|imganim)$/i;
  handler.limit = 5;
  handler.premium = false;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
