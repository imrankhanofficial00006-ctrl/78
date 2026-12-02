// cr: Abdul MD
// rpg/petshop — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/petshop.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "petshop",
  "command": [
    "petshop",
    "tokopet",
    "buypet",
    "belipet"
  ],
  "category": "rpg",
  "desc": "Beli pet se Shop",
  "usage": ".petshop <buy> <pet>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/petshop", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/petshop.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "petshop",
    alias: ["tokopet", "buypet", "belipet"],
    category: "rpg",
    description: "Khareedein pet se Shop",
    usage: ".petshop <khareedein> <pet>",
    example: ".petshop buy cat",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const PETS_FOR_SALE = {
    cat: { name: "🐱 Kucing", price: 5000, desc: "Bawa hoki (Luck tinggi, Attack ho raha)" },
    dog: { name: "🐕 Anjing", price: 6000, desc: "Penjaga setia (Attack tinggi, Defense bagus)" },
    bird: { name: "🐦 Burung", price: 4500, desc: "Lincah & Hoki (Luck bohat tinggi)" },
    fish: { name: "🐟 Ikan", price: 3000, desc: "Murah meriah (Bawa keberuntungan)" },
    rabbit: { name: "🐰 Kelinci", price: 5500, desc: "Mungil & gesit (Balance sab stats)" },
  };
  
  function handler(m) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const petKey = args[1]?.toLowerCase();
  
    if (!action || action !== "buy") {
      let txt = `Halo Petualang! Khush aamdeed di Toko Hewan Peliharaan 🐾🏪\n`;
      txt += `Chunein dost petualanganmu jo lucu-lucu ye!\n\n`;
      
      txt += `*List Peliharaan:*\n`;
      for (const [key, pet] of Object.entries(PETS_FOR_SALE)) {
        txt += `\n*${pet.name}*\n`;
        txt += `💰 Qeemat: Rp ${pet.price.toLocaleString()}\n`;
        txt += `📝 Sifat: ${pet.desc}\n`;
        txt += `👉 Adopsi: \`.petshop khareedein ${key}\`\n`;
      }
      
      txt += `\n\n💰 *Paise Aap:* Rp ${(user.koin || 0).toLocaleString()}`;
      return m.reply(txt);
    }
  
    if (action === "buy") {
      if (!petKey) {
        return m.reply(`Hayo, chahte hain adopsi hewan apa nih? Sebutin jenisnya dong! 😂\nMisaal: \`${m.prefix}petshop khareedein cat\``);
      }
  
      if (user.rpg.pet) {
        return m.reply(`Waduh kak, aap kan udah punya peliharaan! 😭\nKasihan baad mein dia cemburu. Lepas dulu peliharaan lamamu ya koshish karein sistem kawin silang (\`.breeding\`).`);
      }
  
      const petToBuy = PETS_FOR_SALE[petKey];
      if (!petToBuy) {
        return m.reply(`Maaf kak, hewan jenis wo dobara khali ya emang nggak dijual di sini! ❌\nCek daftarnya dobara pake \`${m.prefix}petshop\``);
      }
  
      if ((user.koin || 0) < petToBuy.price) {
        return m.reply(`Aduh uangnya kurang nih banayein biaya adopsi kak! 😭\nTotal biayanya Rp ${petToBuy.price.toLocaleString()} tapi paise kakak sirf Rp ${(user.koin || 0).toLocaleString()}`);
      }
  
      user.koin -= petToBuy.price;
  
      user.rpg.pet = {
        type: petKey,
        name: petToBuy.name.split(" ")[1] || "My Pet",
        level: 1,
        exp: 0,
        hunger: 80,
        stats: null,
      };
  
      db.save();
  
      return m.reply(
        `SELAMAT! 🎉🎉\n\n` +
          `Aap resmi mengadopsi *${petToBuy.name}*!\n` +
          `💰 Biaya Adopsi: *Rp -${petToBuy.price.toLocaleString()}*\n\n` +
          `Dia udah gak sabar pengen jalan-jalan sama aap. Mat lupa kasih makan aur check karein statusnya istemal karein \`${m.prefix}pet\` ya! 🐾✨`
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
