// cr: Abdul MD
// game/cekprime — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekprime",
    "ffprime",
    "sultanff"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekprime",
  "usage": ".cekprime <points>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/freefire/cekprime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cekprime.js"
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
    const points = (text || args.join(' ')).replace(/[^0-9]/g, '').trim();
    if (!points) {
      return m.reply(`👑 *KALKULATOR PRIME POINTS FREE FIRE*\n\n*Format:* ${usedPrefix + command} <Jumlah Prime Points>\n*Misaal:* ${usedPrefix + command} 100000\n*Contoh 2:* ${usedPrefix + command} 1500000`);
    }
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
    try {
      const response = await fetch(`${global.web}/api/freefire/cekprime?apikey=${global.apikey?.vxapi}&points=${encodeURIComponent(points)}`);
      const json = await response.json();
      if (!json.status || !json.result) {
        throw new Error(json.error || "Gagal menghitung Prime Points");
      }
  
      const r = json.result;
      const fin = r.financial_estimation || {};
      const nxt = r.next_tier || {};
  
      let card = `╭━━━〔 👑 *FF PRIME POINTS CALCULATOR* 〕━━━\n`;
      card += `┃ 🌟 *Prime Points:* ${r.prime_points_formatted} Poin\n`;
      card += `┃ 🏆 *Tier Sultan:* ${r.tier_name} (${r.tier_title})\n`;
      card += `┃ 💎 *Setara Diamond:* ${fin.diamonds_formatted || '0 Diamond'}\n`;
      card += `┃ 💵 *Estimasi Paise Top Up:* ${fin.total_spent_formatted || 'Rp 0'}\n`;
      card += `┃\n`;
  
      if (nxt.target_tier) {
        card += `┃ 🚀 *Tier Berikutnya:* ${nxt.target_tier} (Lv.${nxt.target_level})\n`;
        card += `┃ 📉 *Kekurangan Poin:* ${nxt.shortage_points.toLocaleString('id-ID')} Poin dobara\n`;
        card += `┃ 💰 *Biaya Izafi:* ${nxt.shortage_cost_formatted || 'Rp 0'}\n`;
        card += `┃\n`;
      }
  
      card += `┃ 📌 *Note:* Dihitung berdasarkan nilai konversi top-up resmi Free Fire (~Rp 140/point).\n`;
      card += `╰━━━━━━━━━━━━━━━━━━━━━━━`;
  
      await m.reply(card);
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error('Check karein Prime Error:', e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply(`❌ *Nakaam Check karein Prime Points:* ${e.message}`);
    }
  };
  
  handler.help = ["cekprime <points>"];
  handler.tags = ["freefire"];
  handler.command = ["cekprime", "ffprime", "primeff", "sultanff"];
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
