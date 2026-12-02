// cr: Abdul MD
// anime/topanime — satu file: metadata + kode feature (gabungan se engine3/plugins/anime/topanime.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "topanime",
  "command": [
    "topanime",
    "top-anime",
    "waifutop"
  ],
  "category": "anime",
  "desc": "dekhein List karakter anime / waifu terpopuler",
  "usage": ".topanime",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/topanime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/topanime.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "topanime",
    alias: ["top-anime", "waifutop"],
    category: "anime",
    description: "dekhein list karakter anime / waifu terpopuler",
    usage: ".topanime",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    await m.react("🕕");
    
    try {
      const response = await axios.get("https://my.izuka-api.xyz/api/anime/top-anime");
      const data = response.data;
      
      if (!data.status || !data.result || !data.result.result) {
        await m.react("❌");
        return m.reply(`Maaf, sistem nakaam mengambil list Top Anime.`);
      }
  
      const list = data.result.result;
      
      let txt = `🏆 *TOP ANIME CHARACTERS (WAIFU LIST)* 🏆\n\n`;
      txt += `Neeche diye gaye hai list karakter terpopuler aur paling dicintai waqt ye:\n\n`;
      
      const maxItems = Math.min(list.length, 10);
      
      for (let i = 0; i < maxItems; i++) {
        const char = list[i];
        txt += `*${char.rank} - ${char.name}*\n`;
        txt += `- *Jepang:* ${char.japanese}\n`;
        txt += `- *Anime:* ${char.anime}\n`;
        txt += `- *Favorit:* ${char.favorites} | *Votes:* ${char.votes}\n\n`;
      }
      
      txt += `_Menampilkan ${maxItems} karakter teratas._`;
      
      await m.react("✅");
      
      if (list.length > 0 && list[0].image) {
        await sock.sendMessage(m.chat, { image: { url: list[0].image }, caption: txt }, { quoted: m });
      } else {
        await m.reply(txt);
      }
      
    } catch (error) {
      console.error("[TOPANIME Plugin Error]", error);
      await m.react("❌");
      m.reply(`Maaf, koi error aa gaya hai waqt menghubungi server. Meherbani kar ke dobara koshish karein.`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
