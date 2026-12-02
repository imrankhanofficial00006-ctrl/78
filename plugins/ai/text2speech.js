// cr: Abdul MD
// ai/text2speech — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "aitts",
    "text2speech"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature aitts",
  "usage": ".tts <teks>|<voice>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/text2speech", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/text2speech.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
      const API_KEY = global.apikey?.vxapi;
      if (!API_KEY || API_KEY === "MASUKAN_API_KEY_KAMU_DISINI") {
        return m.reply("❌ API Key Haimiya API abhi nahi dikonfigurasi di config.js!");
      }
      let [teks, voice] = text.split('|');
      if (!teks) {
        return m.reply(`🤖 *Text To Speech*\n\nIstemal ki misaal:\n${usedPrefix + command} Halo namaku bot|en-US-JennyNeural\n\n*Note:* Agar awaz nahi diisi, automatic istemal karein default (id-ID-ArdiNeural).`);
      }
      if (!voice) {
        voice = 'id-ID-ArdiNeural';
      }
      await m.react('⏳');
      const apiUrl = `${global.web}/api/ai/text2speech?apikey=${API_KEY}&text=${encodeURIComponent(teks.trim())}&voice=${encodeURIComponent(voice.trim())}`;
      const response = await axios.get(apiUrl, { timeout: 60000 });
      const data = response.data;
      
      let audioUrl = data.result?.audio_url || data.result?.url || data.data?.audio_url || data.data?.url || data.audio_url || data.result || data.data;
      if (typeof audioUrl === 'object' && audioUrl !== null) {
        audioUrl = audioUrl.audio_url || audioUrl.url || JSON.stringify(audioUrl);
      }
      
      if (!data.status || !audioUrl || typeof audioUrl !== 'string' || !audioUrl.startsWith('http')) {
        throw new Error(data.message || data.error || 'Gagal generate audio TTS');
      }
      
      await conn.sendMessage(m.chat, {
        audio: { url: audioUrl },
        mimetype: 'audio/mpeg',
        ptt: true
      }, { quoted: m }).catch(e => m.reply("Nakaam bhej raha media, ye linknya: " + audioUrl));
      await m.react('✅');
    } catch (e) {
      console.error('TTS Error:', e);
      await m.react('❌');
      m.reply(`❌ Nakaam: ${e.response?.data?.error || e.message || 'Terjadi kesalahan sistem'}`);
    }
  };
  
  handler.help = ['tts <teks>|<voice>'];
  handler.tags = ['ai'];
  handler.premium = true;
  handler.command = /^(aitts|text2speech|tts)$/i;
  handler.limit = 1;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
