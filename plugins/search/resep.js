// cr: Abdul MD
// talash/resep — satu file: metadata + kode feature (gabungan se engine3/plugins/talash/resep.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resep",
  "command": [
    "resep",
    "resepmasak",
    "resepmasakan",
    "caramasak"
  ],
  "category": "search",
  "desc": "search karein resep makanan jo lengkap aur enak",
  "usage": ".resep <nama makanan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/resep", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resep.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
      name: "resep",
      alias: ["resepmasak", "resepmasakan", "caramasak"],
      category: "search",
      description: "Talash karein resep makanan jo lengkap aur enak",
      usage: ".resep <naam makanan>",
      example: ".resep ayam geprek",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      if (!text) {
          return m.reply(`🍳 *Talash RESEP*\n\nKetik naam makanan jo chahte hain dicari resepnya.\n*Misaal:* ${m.prefix}resep Nasi Goreng`);
      }
  
      await m.react("🕕");
  
      try {
          const query = encodeURIComponent(text.trim());
          const searchUrl = `https://api.neoxr.eu/api/resep-search?q=${query}&apikey=${NEOXR_APIKEY}`;
  
          const response = await axios.get(searchUrl, { timeout: 30000 });
          const data = response.data;
  
          if (!data || !data.status || !data.data || data.data.length === 0) {
              await m.react("❌");
              return m.reply(`Maaf, resep ke liye "${text}" nahi mila. Koshish karein kata key lain.`);
          }
  
          const maxResults = Math.min(data.data.length, 10);
          let listTxt = `🍳 *Nateeja Talash RESEP: ${text.toUpperCase()}*\n\n`;
          listTxt += `Mila beberapa resep nih, chunein ghalat satu ya:\n\n`;
  
          const searchResults = [];
  
          for (let i = 0; i < maxResults; i++) {
              const item = data.data[i];
              searchResults.push({
                  name: item.name,
                  url: item.url
              });
              listTxt += `*${i + 1}.* ${item.name}\n`;
          }
  
          listTxt += `\n> 💡 *Bhejein number (misaal: 1)* ke liye melihat detail resepnya, ya ketik \`cancel\` ke liye membatalkan talash.`;
          const db = getDatabase();
          const user = db.getUser(m.sender);
  
          user.resep_session = {
              results: searchResults,
              time: Date.now()
          };
          db.save();
  
          await m.react("✅");
          await m.reply(listTxt);
  
      } catch (error) {
          console.error("[RESEP Plugin Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function resepAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
      const db = getDatabase();
      const user = db.getUser(m.sender);
      if (!user || !user.resep_session) return false;
  
      const session = user.resep_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
  
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.resep_session;
          db.save();
          await m.reply(`⏰ *SESI KEDALUWARSA*\n\nSesi talash resep ho chuka berakhir kyunke zyada se 5 minute. Meherbani kar ke ketik command .resep dobara.`);
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
  
      if (text === "batal" || text === "cancel") {
          delete user.resep_session;
          db.save();
          await m.reply(`🚪 Talash resep dibatalkan.`);
          return true;
      }
  
      const choice = parseInt(text);
      if (isNaN(choice) || choice < 1 || choice > session.results.length) {
          return false;
      }
  
      const selectedRecipe = session.results[choice - 1];
      delete user.resep_session;
      db.save();
  
      await m.react("🕕");
  
      try {
          const detailUrl = `https://api.neoxr.eu/api/resep?url=${encodeURIComponent(selectedRecipe.url)}&apikey=${NEOXR_APIKEY}`;
          const detailResponse = await axios.get(detailUrl, { timeout: 30000 });
          const resData = detailResponse.data;
  
          if (!resData || !resData.status || !resData.data) {
              await m.react("❌");
              return m.reply(`Maaf, nakaam mengambil detail resep ke liye "${selectedRecipe.name}".`);
          }
  
          const recipe = resData.data;
          let recipeTxt = `👨‍🍳 *${recipe.title.toUpperCase()}* 👩‍🍳\n\n`;
          recipeTxt += `⏱️ *Waqt:* ${recipe.timeout || "-"}\n`;
          recipeTxt += `🍽️ *Porsi:* ${recipe.portion || "-"}\n\n`;
  
          if (recipe.ingredients && recipe.ingredients.length > 0) {
              recipeTxt += `*🥬 BAHAN-BAHAN:*\n`;
              recipe.ingredients.forEach(bahan => {
                  recipeTxt += `- ${bahan}\n`;
              });
              recipeTxt += `\n`;
          }
  
          if (recipe.steps && recipe.steps.length > 0) {
              recipeTxt += `*🍳 CARA Bana raha:*\n`;
              recipe.steps.forEach((step, index) => {
                  recipeTxt += `*${index + 1}.* ${step}\n\n`;
              });
          }
  
          await m.react("✅");
  
          if (recipe.thumbnail) {
              await sock.sendMessage(m.chat, {
                  image: { url: recipe.thumbnail },
                  caption: recipeTxt
              }, { quoted: m });
          } else {
              await m.reply(recipeTxt);
          }
  
      } catch (error) {
          console.error("[RESEP Detail Error]", error);
          await m.react("☢");
          await m.reply(`Koi error aa gaya hai waqt memuat resep. Meherbani kar ke dobara koshish karein.`);
      }
  
      return true;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "resepAnswerHandler", { enumerable: true, get: () => resepAnswerHandler });
  return __hmExports
})
