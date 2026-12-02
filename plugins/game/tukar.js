// cr: Abdul MD
// game/tukar — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["tukar", "tukarkoin", "buycoin"],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tukar",
  "usage": ".tukar <jumlah/all>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/game/tukar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/tukar.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      const sender = m._normSender || m.sender;
      let user = global.db?.data?.users?.[sender] || global.db?.data?.users?.[m.sender];
      if (!user) return m.reply("❌ Aap abhi nahi terdaftar di database.");
  
      // Kurs: 50 Koin = 1 Limit
      const RATE = 50;
      let coin = user.coin !== undefined ? user.coin : (user.exp || 0);
  
      if (!text) {
          let txt = `🪙 *PENUKARAN KOIN KE LIMIT* ⚡\n\n` +
                    `Aap sakta hai menukarkan koin nateeja main game / aktivitas group menjadi *Limit* izafi!\n\n` +
                    `📊 *Kurs Penukaran:* ${RATE} Koin = 1 Limit\n` +
                    `💰 *Koin Aap:* ${coin.toLocaleString('id-ID')} Koin\n` +
                    `⚡ *Sisa Limit Aap:* ${user.limit || 0}\n\n` +
                    `📌 *Cara Tukar:*\n` +
                    `• *${usedPrefix + command} <jumlah_limit>*\n` +
                    `• *${usedPrefix + command} all* _(Tukar sab koin jo cukup)_\n\n` +
                    `💡 *Misaal:*\n` +
                    `• *${usedPrefix + command} 5* _(Butuh ${5 * RATE} Koin)_\n` +
                    `• *${usedPrefix + command} 10* _(Butuh ${10 * RATE} Koin)_`;
  
          return m.reply(txt.trim());
      }
  
      let count = 0;
      if (text.trim().toLowerCase() === 'all' || text.trim().toLowerCase() === 'semua') {
          count = Math.floor(coin / RATE);
          if (count < 1) {
              return m.reply(`❌ Koin aap nahi cukup ke liye ditukar minimal 1 Limit (Butuh minimal ${RATE} Koin). Koin aap waqt ye: ${coin}`);
          }
      } else {
          count = parseInt(text.trim().replace(/[^0-9]/g, ''));
          if (!count || isNaN(count) || count < 1) {
              return m.reply(`⚠️ Daalein jumlah limit jo chahte hain ditukar!\nMisaal: *${usedPrefix + command} 5*`);
          }
      }
  
      let cost = count * RATE;
      if (coin < cost) {
          return m.reply(`❌ Koin nahi cukup!\nUntuk menukar *${count} Limit*, aap membutuhkan *${cost.toLocaleString('id-ID')} Koin*.\nKoin aap waqt ye sirf: *${coin.toLocaleString('id-ID')} Koin*.`);
      }
  
      // Potong koin & add karein limit
      if (user.coin !== undefined) user.coin = Math.max(0, user.coin - cost);
      if (user.exp !== undefined) user.exp = Math.max(0, user.exp - cost);
      user.limit = (user.limit || 0) + count;
  
      let successTxt = `🎉 *PENUKARAN KOIN Kamyab!* ⚡\n\n` +
                       `🪙 *Koin Terpakai:* -${cost.toLocaleString('id-ID')} Koin\n` +
                       `⚡ *Limit Didapat:* +${count} Limit\n` +
                       `📊 *Sisa Koin Aap:* ${(user.coin !== undefined ? user.coin : (user.exp || 0)).toLocaleString('id-ID')} Koin\n` +
                       `⚡ *Total Limit Aap:* ${user.limit} Limit\n\n` +
                       `_Kumpulkan koin zyada banyak se bermain game (.asahotak, .tebakgambar, .family100, dll)!_`;
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
      return m.reply(successTxt.trim());
  };
  
  handler.help = ['tukar <jumlah/all>', 'buycoin <jumlah/all>', 'redeem <jumlah/all>'];
  handler.tags = ['game', 'store'];
  handler.command = /^(tukar|tukarkoin|buycoin|redeem)$/i;
  handler.limit = 0;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
