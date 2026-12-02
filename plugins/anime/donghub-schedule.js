// cr: Abdul MD
// anime/donghub-schedule — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "donghub-schedule",
    "donghubschedule",
    "donghuaschedule",
    "jadwaldonghua"
  ],
  "category": "anime",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature donghub-schedule",
  "usage": ".donghub-schedule"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/donghua/donghub-schedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/donghub-schedule.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, usedPrefix, command }) => {
      await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
      try {
          let apiKey = global.apikey?.vxapi || global.apiKey;
          let url = `${global.web}/api/donghua/donghub-schedule?apikey=${apiKey}`;
          
          let res = await fetch(url);
          let json = await res.json();
          
          if (json.status && json.result) {
              let schedule = json.result;
              const botName = (global.botname || 'BOT').toUpperCase();
              let txt = `📅 *${botName} - JADWAL RILIS DONGHUA*\n\n`;
  
              for (let day in schedule) {
                  if (Array.isArray(schedule[day]) && schedule[day].length > 0) {
                      txt += `🗓️ *[ ${day.toUpperCase()} ]*\n`;
                      schedule[day].slice(0, 6).forEach((item) => {
                          txt += `• *${item.title}*\n  ⏰ ${item.releaseTime || '-'} | ${item.episode || '-'} | Slug: \`${item.slug}\`\n`;
                      });
                      txt += `\n`;
                  }
              }
  
              txt += `💡 *Tips:* Ketik *${usedPrefix}donghub-detail <slug>* ke liye melihat detail donghua.`;
  
              await m.reply(txt.trim());
              await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
          } else {
              await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
              m.reply(json.error || 'Gagal memuat jadwal rilis donghua.');
          }
      } catch (e) {
          console.error('[Donghub Schedule Error]', e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
          m.reply('Koi error aa gaya hai: ' + (e.message || 'Server error.'));
      }
  }
  
  handler.help = ['donghub-schedule']
  handler.tags = ['donghua']
  handler.command = /^(donghub-schedule|donghubschedule|donghuaschedule|jadwaldonghua)$/i
  handler.premium = false
  handler.limit = 1;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
