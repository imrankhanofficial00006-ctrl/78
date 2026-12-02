// cr: Abdul MD
// game/karakter-freefire — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "karakter-freefire"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature karakter-freefire",
  "usage": ".karakter-freefire"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/game/karakter-freefire", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/karakter-freefire.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, usedPrefix, command }) => {
      conn.game = conn.game ? conn.game : {};
      conn['karakter-freefire'] = conn['karakter-freefire'] ? conn['karakter-freefire'] : {};
      let id = m.chat;
  
      if (id in conn['karakter-freefire'] || id in conn.game) {
          conn.reply(m.chat, `⚠️ Abhi bhi maujood hai game *${conn.game[id] || 'karakter-freefire'}* jo abhi nahi terjawab di chat ye!\nSelesaikan ya ketik *nyerah* terlebih dahulu.`, conn['karakter-freefire']?.[id]?.[0] || m);
          throw false;
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let apiKey = global.apikey?.vxapi || global.apiKey;
          
          const response = await fetch(`${global.web}/api/game/karakter-freefire?apikey=${apiKey}`);
          const json = await response.json();
          
          if (!json.status || !json.result) throw new Error(json.error || json.message || "Gagal mengambil soal game dari server");
  
          let p = json.result;
  
          let soalText = p.soal || p.pertanyaan || p.str || p.deskripsi || p.caption || "Tebak jawaban dari petunjuk berikut:";
          let answerData = p.jawaban !== undefined ? p.jawaban : (p.result !== undefined ? p.result : (p.nama || p.name || p.title || ''));
          let clueText = p.bantuan || p.clue || p.tipe || '';
          let mediaUrl = p.img || p.image || p.gambar || p.link || p.audio || p.url || null;
          let isAudio = 'image' === 'audio' || (mediaUrl && (mediaUrl.endsWith('.mp3') || mediaUrl.endsWith('.opus') || mediaUrl.endsWith('.m4a')));
  
          let text = `🎮 *${'TEBAK KARAKTER FREE FIRE'}*\n\n`;
          text += `📝 *Soal:* ${soalText}\n`;
          if (clueText) text += `💡 *Petunjuk:* ${clueText}\n`;
          text += `\n⏰ *Waqt:* 60 second\n`;
          text += `🎁 *Hadiah:* +500 XP & +10 Koin\n\n`;
          text += `Reply karein (reply) paigham ye ke liye menjawab!\n`;
          text += `Ketik *nyerah* ke liye menyerah.`;
  
          let msgOptions = { text: text.trim() };
          if (mediaUrl && typeof mediaUrl === 'string' && mediaUrl.startsWith('http')) {
              if (isAudio) {
                  msgOptions = { audio: { url: mediaUrl }, mimetype: 'audio/mp4', ptt: false, caption: text.trim() };
              } else {
                  try {
                      let imgRes = await fetch(mediaUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
                      if (imgRes.ok) {
                          let buffer = await imgRes.arrayBuffer();
                          msgOptions = { image: Buffer.from(buffer), caption: text.trim() };
                      } else {
                          msgOptions = { image: { url: mediaUrl }, caption: text.trim() };
                      }
                  } catch (err) {
                      msgOptions = { image: { url: mediaUrl }, caption: text.trim() };
                  }
              }
          }
  
          conn.game[id] = 'karakter-freefire';
          conn['karakter-freefire'][id] = [
              await conn.sendMessage(m.chat, msgOptions, { quoted: m }),
              json,
              setTimeout(() => {
                  if (conn['karakter-freefire'] && conn['karakter-freefire'][id]) {
                      let ansDisplay = Array.isArray(answerData) ? answerData.join(' / ') : answerData;
                      conn.reply(m.chat, `⏳ *Waqt Khatam!*\n\nJawabannya hai: *${ansDisplay}*`, conn['karakter-freefire'][id][0]);
                      delete conn['karakter-freefire'][id];
                      if (conn.game) delete conn.game[id];
                  }
              }, 60000),
              answerData
          ];
          
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
          console.error('[Game karakter-freefire Error]', e);
          m.reply("❌ Error: " + (e.message || "Gagal memulai game"));
      }
  }
  
  handler.help = ['karakter-freefire']
  handler.tags = ['game']
  handler.command = /^karakter-freefire$/i
  handler.limit = 1;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
