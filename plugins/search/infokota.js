// cr: Abdul MD
// talash/infokota — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "infokota",
    "daerah",
    "infodaerah"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature infokota",
  "usage": ".infokota <nama_kota>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/search/infokota", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/infokota.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`⚠️ *Naam likhein kota/daerah/provinsi!*\nMisaal: ${usedPrefix + command} Bandung`);
  
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
    try {
      const apiKey = global.apikey?.vxapi;
      const res = await fetch(`${global.web}/api/search/infokota?apikey=${apiKey}&kota=${encodeURIComponent(text)}`);
      const json = await res.json();
  
      if (!json.status || !json.result) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply(`❌ Maloomat nahi mila ke liye kota/daerah: "${text}"`);
      }
  
      const r = json.result;
      let output = `🏛️ *Maloomat WILAYAH & DAERAH*\n\n`;
      output += `📌 *Naam:* ${r.nama || text}\n`;
      if (r.provinsi) output += `• 🗺️ *Provinsi:* ${r.provinsi}\n`;
      if (r.negara) output += `• 🇮🇩 *Negara:* ${r.negara}\n`;
      if (r.wali_kota) output += `• 👤 *Wali Kota:* ${r.wali_kota}\n`;
      if (r.bupati) output += `• 👤 *Bupati:* ${r.bupati}\n`;
      if (r.gubernur) output += `• 👤 *Gubernur:* ${r.gubernur}\n`;
      if (r.luas) output += `• 📐 *Luas Wilayah:* ${r.luas}\n`;
      if (r.populasi) output += `• 👥 *Jumlah Penduduk:* ${r.populasi}\n`;
      if (r.kepadatan) output += `• 🏢 *Kepadatan:* ${r.kepadatan}\n`;
      if (r.semboyan) output += `• 📜 *Semboyan:* ${r.semboyan}\n`;
      if (r.julukan) output += `• 🏷️ *Julukan:* ${r.julukan}\n`;
      if (r.jumlah_kecamatan) output += `• 🏘️ *Kecamatan:* ${r.jumlah_kecamatan}\n`;
      if (r.zona_waktu) output += `• ⏰ *Zona Waqt:* ${r.zona_waktu}\n`;
      if (r.kode_pos) output += `• 📮 *Kode Pos:* ${r.kode_pos}\n`;
      
      if (r.deskripsi) {
        output += `\n📖 *Tafseel:*\n${r.deskripsi}\n`;
      }
      if (r.url) {
        output += `\n🔗 *Sumber:* ${r.url}\n`;
      }
  
      output += `\n✨ *Haimiya API Info Daerah Indonesia*`;
  
      await m.reply(output.trim());
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
      console.error(e);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      m.reply("❌ Nakaam memuat info kota: " + e.message);
    }
  };
  
  handler.help = ['infokota <nama_kota>', 'daerah <nama_kota>'];
  handler.tags = ['search'];
  handler.command = /^(infokota|daerah|infodaerah)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
