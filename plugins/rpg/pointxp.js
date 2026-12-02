// cr: Abdul MD
// rpg/pointxp — satu file: metadata + kode feature (gabungan se engine7/plugins/rpg/pointxp.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "expoint",
  "command": [
    "expoint"
  ],
  "category": "rpg",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/pointxp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pointxp.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "expoint",
    alias: [],
    category: "rpg",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, args }) {
      const conn = sock;
    let user = global.db.data.users[m.sender];
    if (!user) throw "Data pengguna tidak ditemukan. Pastikan Anda terdaftar!";
  
    // Periksa argumen
    if (!args[0]) return m.reply("Gunakan format: `.expoint [type]|[jumlah]`\nContoh: `.expoint mana|1`");
    const [type, jumlahStr] = args[0].split('|');
    if (!type || !jumlahStr) return m.reply("Format ghalat hai. Istemal karein format `.expoint [type]|[jumlah]`.");
  
    let jumlah = parseInt(jumlahStr);
    if (isNaN(jumlah) || jumlah <= 0) return m.reply("Jumlah zaroori hai berupa number positif.");
  
    // List jenis poin jo sakta hai dibeli
    const validTypes = ['mana', 'health', 'stamina'];
    if (!validTypes.includes(type)) return m.reply(`Tipe ghalat hai. Chunein ghalat satu: ${validTypes.join(', ')}`);
  
    // Qeemat per poin (tabdeel karein sesuai kebutuhan)
    const pricePerPoint = 100; // Qeemat per poin
    const totalCost = jumlah * pricePerPoint;
  
    // Periksa apakah user memiliki cukup paise
    if (user.money < totalCost) {
      return m.reply(`Paise aap nahi cukup! Aap butuh Rp ${new Intl.NumberFormat('id-ID').format(totalCost)} ke liye membeli ${jumlah} ${type}.`);
    }
  
    // Proses pembelian
    user.money -= totalCost;
    user[type] = (user[type] || 0) + jumlah;
  
    // Balasan kamyab
    m.reply(`Pembelian kamyab! Aap membeli ${jumlah} ${type} seharga Rp ${new Intl.NumberFormat('id-ID').format(totalCost)}.\nSaldo tersisa: Rp ${new Intl.NumberFormat('id-ID').format(user.money)}.`);
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
