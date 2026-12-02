// cr: Abdul MD
// talash/spotify — satu file: metadata + kode feature (gabungan se engine3/plugins/talash/spotify.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "spotify",
  "command": [
    "spotifysearch",
    "spsearch"
  ],
  "category": "search",
  "desc": "search karein List Music di Spotify berdasarkan judul ya artis",
  "usage": ".spotify <query>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/spotify", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/spotify.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const sharp = __hmDef(require("sharp"));
  
  const pluginConfig = {
    name: "spotify",
    alias: ["spotifysearch", "spsearch"],
    category: "search",
    description: "Talash kar raha list gana di Spotify berdasarkan unwan ya artis",
    usage: ".spotify <query>",
    example: ".spotify neffex grateful",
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
      return m.reply("❌ *Waduh, kata kuncinya mana nih?*\n\nKamu harus memasukkan judul lagu atau nama artis yang ingin dicari di Spotify. \n\nContoh penggunaan: `.spotify bruno mars`");
    }
  
    await m.react("🕕");
  
    try {
      const res = await axios.get(`https://api.nexray.eu.cc/search/spotify?q=${encodeURIComponent(text)}`);
      const data = res.data;
  
      if (!data.status || !data.result || data.result.length === 0) {
        await m.react("❌");
        return m.reply(`⚠️ *Maaf, gana nahi mila!* \n\nAku ho chuka talash kar raha ke sath kata key *${text}* tapi nahi maujood hai nateeja di Spotify. Koshish karein istemal karein unwan jo zyada spesifik ya.`);
      }
  
      const results = data.result.slice(0, 5);
      const firstResult = results[0];
  
      let contentText = `✨ *Nateeja Talash SPOTIFY* ✨\n\nHalo! Main kamyab menemukan beberapa gana berdasarkan kata key *${text}*. Neeche diye gaye hai list teratasnya:\n\n`;
  
      results.forEach((t, i) => {
        contentText += `*${i + 1}. ${t.title}*\n`;
        contentText += `   🎤 Artis: ${t.artist}\n`;
        contentText += `   ⏱️ Durasi: ${t.duration}\n`;
        contentText += `   🔗 Link: ${t.url}\n\n`;
      });
  
      contentText += `*Note*: Aap sakta hai menyalin link gana di atas aur menggunakan command \`.spdl <link>\` ke liye mengunduhnya secara langsung! Ya tekan tombol di bawah ye ke liye gana pertama. 🚀`;
  
      let thumbnailBuffer = null;
      try {
        const imageResponse = await axios.get(firstResult.thumbnail, { responseType: "arraybuffer" });
        thumbnailBuffer = await sharp(imageResponse.data).resize(300, 170).jpeg().toBuffer();
      } catch (e) {
      }
  
      if (thumbnailBuffer) {
        await sock.sendButtons(m.chat, {
          location: {
            lat: 0,
            lng: 0,
            name: firstResult.title,
            address: `🎤 ${firstResult.artist} | ⏱️ ${firstResult.duration}`,
            jpegThumbnail: thumbnailBuffer,
          },
          text: contentText,
          footer: '🚀 Abdul MD - Spotify Talash',
          buttons: [
            { displayText: '🎵 Unduh Lagu Pertama', id: `.spdl ${firstResult.url}` },
          ],
        }, { quoted: m });
      } else {
        await m.reply(contentText);
      }
  
      await m.react("✅");
  
    } catch (err) {
      console.error("[Spotify Talash]", err.message);
      await m.react("☢");
      m.reply("😔 *Aduh, sepertinya API sedang bermasalah.* \n\nTerjadi kesalahan fatal saat mencoba memproses pencarian Spotify. Silakan coba lagi nanti ya!");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
