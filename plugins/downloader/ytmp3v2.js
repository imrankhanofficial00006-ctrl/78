// cr: Abdul MD
// downloader/ytmp3v2 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ytmp3v2",
    "yta2",
    "ytaudio2"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ytmp3v2",
  "usage": ".ytmp3v2 <link>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/downloader/ytmp3v2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/ytmp3v2.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      try {
          const API_KEY = global.apikey?.vxapi;
          if (!text) {
              return m.reply(`🎵 *${global.botname || 'BOT'} - YTMP3 V2 DOWNLOADER*` + '\n\n' +
                  `📌 *Cara Istemal karein:*` + '\n' +
                  `> \`${usedPrefix + command} <link youtube>\`` + '\n\n' +
                  `💡 *Misaal:*` + '\n' +
                  `> \`${usedPrefix + command} https://youtu.be/dQw4w9WgXcQ\``);
          }
  
          await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
  
          const cleanUrl = text.trim();
          let apiUrl = `${global.web}/api/downloader/ytmp3v2?apikey=${API_KEY}&url=${encodeURIComponent(cleanUrl)}`;
          let response = await axios.get(apiUrl, { timeout: 60000 }).catch(() => null);
          let resJson = response?.data;
  
          if (!resJson || !resJson.status) {
              let fbRes = await axios.get(`${global.web}/api/downloader/ytmp3?apikey=${API_KEY}&url=${encodeURIComponent(cleanUrl)}`, { timeout: 60000 }).catch(() => null);
              if (fbRes?.data?.status) resJson = fbRes.data;
          }
  
          if (!resJson || !resJson.status) {
              await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
              return m.reply(`❌ *Download karne mein nakami hui audio:* ${resJson?.error || resJson?.message || 'Tidak dapat memproses tautan.'}`);
          }
  
          const data = resJson.result || resJson.data || resJson;
          const title = data.title || 'YouTube Audio';
          const channel = data.channel || data.author || 'YouTube';
          const thumbnailUrl = data.thumbnail || `https://i.ytimg.com/vi/${data.video_id || ''}/hqdefault.jpg`;
          const downloadUrl = data.download_url || data.downloadUrl || data.download || data.url;
  
          if (!downloadUrl) {
              await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
              return m.reply("❌ Nahi mila URL download audio.");
          }
  
          await conn.sendMessage(m.chat, { react: { text: '📥', key: m.key } });
  
          const audioRes = await axios.get(downloadUrl, {
              responseType: 'arraybuffer',
              timeout: 180000,
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
              }
          });
  
          const audioBuffer = Buffer.from(audioRes.data);
          const safeTitle = title.replace(/[\\/:*?"<>|]/g, '').trim() || 'audio';
          const filename = `${safeTitle}.mp3`;
          const caption = `🎵 *${global.botname || 'BOT'} - YTMP3 V2 DOWNLOADER*\n\n📌 *Unwan:* ${title}\n👤 *Channel:* ${channel}\n✨ *Request by:* ${m.pushName || 'User'}`;
          const sizeMB = (audioBuffer.length / (1024 * 1024)).toFixed(1);
  
          let sent = false;
  
          // 1. Koshish karein mode audio biasa (agar <= 20MB)
          if (audioBuffer.length <= 20 * 1024 * 1024) {
              try {
                  await conn.sendMessage(m.chat, {
                      audio: audioBuffer,
                      mimetype: 'audio/mpeg',
                      ptt: false,
                      fileName: filename
                  }, { quoted: m });
                  sent = true;
              } catch (errAudio) {
                  console.warn('[YTMP3V2] Nakaam bhejein mode audio, fallback ke dokumen:', errAudio.message);
              }
          }
  
          // 2. Fallback mode dokumen (sampai 100MB)
          if (!sent && audioBuffer.length <= 100 * 1024 * 1024) {
              try {
                  await conn.sendMessage(m.chat, {
                      document: audioBuffer,
                      mimetype: 'audio/mpeg',
                      fileName: filename,
                      caption: caption
                  }, { quoted: m });
                  sent = true;
              } catch (errDoc) {
                  console.warn('[YTMP3V2] Nakaam bhejein dokumen:', errDoc.message);
              }
          }
  
          // 3. Fallback direct link agar file terlalu besar (> 100MB)
          if (!sent) {
              await conn.sendMessage(m.chat, {
                  text: `${caption}\n\n⚠️ *Ukuran audio (${sizeMB} MB) terlalu besar ke liye diunggah langsung ke WhatsApp.*\n📥 *Link Download Langsung:*\n${downloadUrl}`
              }, { quoted: m });
          }
  
          await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  
      } catch (e) {
          console.error('YTMP3V2 Error:', e);
          await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
          m.reply(`❌ *YTMP3V2 Error:* ${e.message || 'Terjadi kesalahan internal'}`);
      }
  };
  
  handler.help = ['ytmp3v2 <link>', 'yta2 <link>', 'ytaudio2 <link>'];
  handler.tags = ['downloader'];
  handler.command = /^(ytmp3v2|yta2|ytaudio2)$/i;
  
  handler.limit = true
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
