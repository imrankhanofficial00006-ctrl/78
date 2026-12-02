// cr: Abdul MD
// talash/yts — satu file: metadata + kode feature (gabungan se engine3/plugins/talash/yts.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "yts",
  "command": [
    "youtubesearch"
  ],
  "category": "search",
  "desc": "search karein video di YouTube berdasarkan kata kunci aur menampilkan detail lengkap beserta thumbnail.",
  "usage": ".yts <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  },
  "override": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/yts", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/yts.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const yts = __hmDef(require("yt-search"));
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.mjs");
  const axios = __hmDef(require("axios"));
  const sharp = __hmDef(require("sharp"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
    name: "yts",
    alias: ["ytsearch", "youtubesearch"],
    category: "search",
    description: "Talash kar raha video di YouTube berdasarkan kata key aur menampilkan detail lengkap beserta thumbnail.",
    usage: ".yts <query>",
    example: ".yts lagu pop terbaru",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    if (!text) {
      return m.reply("❌ *Waduh, kata kuncinya kosong!*\n\nKamu harus memasukkan kata kunci judul video yang ingin dicari ya. \n\nContoh penggunaan: `.yts gana galau indonesia`");
    }
  
    await m.react("🕕");
  
    try {
      const searchResults = await yts(text);
      const videos = searchResults.videos;
  
      if (!videos || videos.length === 0) {
        await m.react("❌");
        return m.reply("⚠️ *Maaf banget, pencarian tidak menemukan hasil apa pun.* \n\nMungkin kata kuncinya terlalu spesifik. Coba gunakan kata kunci lain yang lebih umum ya!");
      }
  
      const firstVideo = videos[0];
  
      const imageResponse = await axios.get(firstVideo.thumbnail, { responseType: "arraybuffer" });
      const thumbnailBuffer = await sharp(imageResponse.data).resize(300, 170).jpeg().toBuffer();
  
      const contentText = `✨ *Nateeja Talash YOUTUBE* ✨
  
  Halo! Ye dia nateeja talash teratas jo main temukan berdasarkan kata key jo aap berikan. 
  
  🔎 *Kata Key Talash*: ${text}
  🎬 *Unwan Video*: ${firstVideo.title}
  📺 *Naam Channel*: ${firstVideo.author.name}
  ⏱️ *Durasi Video*: ${firstVideo.timestamp}
  👁️ *Jumlah Penonton*: ${firstVideo.views} views
  📅 *Waqt Diunggah*: ${firstVideo.ago}
  🔗 *Link Video*: ${firstVideo.url}
  
  *Note Izafi*: Thumbnail se video ye ho chuka main sematkan di bagian atas paigham (peta lokasi) sesuai permintaanmu. Keren kan? 😎
  
  Chunein ghalat satu tombol di bawah ye ke liye langsung download kar raha nateeja video ya audio-nya!`;
  
      const content = {
        buttonsMessage: {
          buttons: [
            {
              buttonId: `.ytmp4 ${firstVideo.url}`,
              buttonText: { displayText: '🎥 Unduh Video' },
              type: 1,
            },
            {
              buttonId: `.ytmp3 ${firstVideo.url}`,
              buttonText: { displayText: '🎵 Unduh Audio' },
              type: 1,
            },
          ],
          locationMessage: {
            jpegThumbnail: thumbnailBuffer,
            name: firstVideo.title,
            address: `📺 Channel: ${firstVideo.author.name} | ⏱️ Durasi: ${firstVideo.timestamp}`
          },
          contentText: contentText,
          footerText: config.bot.name,
          headerType: 6,
        },
      };
  
      const msg = generateWAMessageFromContent(m.chat, content, {
        quoted: m,
      });
  
      await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
      await m.react("✅");
  
    } catch (error) {
      console.error(error);
      await m.react("❌");
      m.reply("😔 *Aduh, sepertinya ada masalah di sistemku.* \n\nTerjadi kesalahan saat mencoba mencari video tersebut di YouTube. Mohon tunggu beberapa saat dan coba lagi nanti ya!");
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
