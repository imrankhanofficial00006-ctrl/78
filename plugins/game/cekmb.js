// cr: Abdul MD
// game/cekmb — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekmb",
    "ffmb",
    "membershipff",
    "cekmembership"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekmb",
  "usage": ""
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/freefire/cekmb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cekmb.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, {
    conn,
    usedPrefix,
    command,
    text,
    args
  }) => {
    const weeklyDays = parseInt(args[0]) || 7;
    const monthlyDays = parseInt(args[1]) || 30;
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
    try {
      const response = await fetch(`${global.web}/api/freefire/cekmb?apikey=${global.apikey?.vxapi}&weekly=${weeklyDays}&monthly=${monthlyDays}`);
      const json = await response.json();
      if (!json.status || !json.result) {
        throw new Error(json.error || "Gagal menghitung diamond membership");
      }
  
      const r = json.result;
      const bk = r.breakdown || {};
      const tot = r.total_estimation || {};
  
      let card = `╭━━━〔 💎 *FF MEMBERSHIP CALCULATOR* 〕━━━\n`;
      card += `┃ 📅 *Mingguan:* ${bk.weekly?.days || 0} Din (${bk.weekly?.formatted || '0 DM'})\n`;
      card += `┃ 🗓️ *Bulanan:* ${bk.monthly?.days || 0} Din (${bk.monthly?.formatted || '0 DM'})\n`;
      if (bk.super_vip_perk?.active) {
        card += `┃ ⭐ *Super VIP Bonus:* +${bk.super_vip_perk.total_bonus_diamonds} Diamond (${bk.super_vip_perk.shared_days} Din)\n`;
      }
      card += `┃\n`;
      card += `┃ 💎 *Total Diamond Dasar:* ${tot.base_diamonds_formatted || '0 Diamond'}\n`;
      card += `┃ 👑 *Total Diamond + VIP:* ${tot.total_diamonds_formatted || '0 Diamond'}\n`;
      card += `┃ 💵 *Estimasi Nilai:* ${tot.estimated_value_formatted || 'Rp 0'}\n`;
      card += `┃\n`;
      card += `┃ 📌 *Note:* Dihitung se klaim harian 50 DM/din + Super VIP Privilege 15 DM/din.\n`;
      card += `╰━━━━━━━━━━━━━━━━━━━━━━━`;
  
      await m.reply(card);
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error('Check karein MB Error:', e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply(`❌ *Nakaam Check karein Membership:* ${e.message}`);
    }
  };
  
  handler.help = ["cekmb [hari_mingguan] [hari_bulanan]"];
  handler.tags = ["freefire"];
  handler.command = ["cekmb", "ffmb", "membershipff", "cekmembership"];
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
