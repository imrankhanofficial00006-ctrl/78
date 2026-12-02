// cr: Abdul MD
// anime/donghub-detail — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "donghub-detail",
    "donghubdetail"
  ],
  "category": "anime",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature donghub-detail",
  "usage": ".donghub-detail <slug>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/donghua/donghub-detail", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/donghub-detail.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`⚠️ Daalein slug donghua!\n\nMisaal: *${usedPrefix}${command} soul-land-2* ya *${usedPrefix}${command} btth*`);
      
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      try {
          let apiKey = global.apikey?.vxapi || global.apiKey;
          let url = `${global.web}/api/donghua/donghub-detail?apikey=${apiKey}&slug=${encodeURIComponent(text.trim())}`;
          
          let res = await fetch(url);
          let json = await res.json();
          
          if (json.status && json.result) {
              let data = json.result;
              const botName = (global.botname || 'BOT').toUpperCase();
              let txt = `🐉 *${botName} - DONGHUA DETAIL*\n\n`;
  
              txt += `🎬 *Unwan:* ${data.title || '-'}\n`;
  
              // Metadata
              if (data.metadata && typeof data.metadata === 'object') {
                  txt += `\n📋 *Maloomat DONGHUA:*\n`;
                  for (let k in data.metadata) {
                      txt += `• *${k}:* ${data.metadata[k]}\n`;
                  }
              }
  
              // Genres
              if (Array.isArray(data.genres) && data.genres.length > 0) {
                  txt += `🏷️ *Genre:* ${data.genres.map(g => g.name || g).join(', ')}\n`;
              }
  
              // Synopsis
              if (data.synopsis) {
                  txt += `\n📖 *SINOPSIS:*\n${data.synopsis}\n`;
              }
  
              // Episodes
              if (Array.isArray(data.episodes) && data.episodes.length > 0) {
                  txt += `\n📺 *List EPISODE (${data.episodes.length}):*\n`;
                  data.episodes.slice(0, 15).forEach((ep) => {
                      txt += `• *${ep.title || 'Episode'}* (${ep.subStatus || '-' })\n  Slug: \`${ep.slug || '-'}\` | ${ep.date || '-'}\n`;
                  });
                  if (data.episodes.length > 15) {
                      txt += `... aur ${data.episodes.length - 15} episode lainnya.\n`;
                  }
                  txt += `\n💡 *Tip:* Ketik *${usedPrefix}donghub-episode <slug-episode>* ke liye streaming episode.\n`;
              }
  
              let cover = data.cover || data.image;
              if (cover && typeof cover === 'string' && cover.startsWith('http')) {
                  try {
                      await conn.sendMessage(m.chat, {
                          image: { url: cover },
                          caption: txt.trim()
                      }, { quoted: m });
                  } catch (e) {
                      await m.reply(txt.trim());
                  }
              } else {
                  await m.reply(txt.trim());
              }
  
              await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
          } else {
              await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
              m.reply(json.error || 'Detail donghua tidak ditemukan. Cek kembali slug target.');
          }
      } catch (e) {
          console.error('[Donghub Detail Error]', e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
          m.reply('Koi error aa gaya hai: ' + (e.message || 'Server error.'));
      }
  }
  
  handler.help = ['donghub-detail <slug>']
  handler.tags = ['donghua']
  handler.command = /^(donghub-detail|donghubdetail|donghuadetail)$/i
  handler.premium = false
  handler.limit = 1;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
