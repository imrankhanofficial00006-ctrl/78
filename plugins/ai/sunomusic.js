// cr: Abdul MD
// ai/sunomusic — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sunomusic",
    "aimusic",
    "buatlagu"
  ],
  "category": "ai",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sunomusic",
  "usage": ".sunomusic <prompt>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/ai/sunomusic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/sunomusic.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
      return m.reply(`⚠️ Daalein tafseel gana jo chahte hain banaya gaya!\n\nMisaal:\n*${usedPrefix + command} gana pop ceria tentang kopi pagi*`);
    }
  
    m.reply('Ho raha memproses permintaan musik... Proses ye butuh waqt sekitar 1-2 minute. Meherbani kar ke intezar karein.');
    try {
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      let createUrl = `${global.web}/api/ai/suno-create?apikey=${global.apikey?.vxapi}&prompt=${encodeURIComponent(text)}&title=Suno%20Song&style=Pop&instrument=false`;
      let res = await fetch(createUrl);
      let json = await res.json();
      
      if (json.status && (json.result || json.data)) {
        let taskId = json.result?.task_id || json.data?.task_id || json.result || json.data;
        if (!taskId) return m.reply('Nakaam mendapatkan Task ID se server.');
        
        let audioUrl = null;
        for (let i = 0; i < 20; i++) {
          await new Promise(r => setTimeout(r, 6000));
          let checkUrl = `${global.web}/api/ai/suno-get?apikey=${global.apikey?.vxapi}&id=${encodeURIComponent(taskId)}`;
          let checkRes = await fetch(checkUrl);
          let checkJson = await checkRes.json();
          
          if (checkJson.status && checkJson.result) {
            let audios = checkJson.result.data || checkJson.result.audios || (Array.isArray(checkJson.result) ? checkJson.result : []);
            if (audios[0]?.audio_url || checkJson.result.audio_url) {
              audioUrl = audios[0]?.audio_url || checkJson.result.audio_url;
              break;
            }
          }
        }
        
        if (audioUrl) {
          await conn.sendMessage(m.chat, {
            audio: { url: audioUrl },
            mimetype: 'audio/mp4'
          }, { quoted: m }).catch(e => m.reply("Nakaam bhej raha media, ye linknya: " + audioUrl));
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
        } else {
          m.reply('⏱️ Waqt intezar karein khatam. API ho raha sibuk, meherbani kar ke koshish karein check karein baad mein ke sath task_id: ' + taskId);
        }
      } else {
        throw new Error(json.error || json.message || "Server menolak permintaan pembuatan lagu");
      }
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply('Koi error aa gaya hai par server AI Musik: ' + e.message);
    }
  };
  
  handler.help = ['sunomusic <prompt>'];
  handler.tags = ['ai'];
  handler.premium = true;
  handler.command = /^(sunomusic|aimusic|buatlagu)$/i;
  handler.limit = 5;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
