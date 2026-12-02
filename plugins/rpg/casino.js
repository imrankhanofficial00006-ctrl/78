// cr: Abdul MD
// rpg/casino — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/casino.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "casino",
  "command": [
    "gamble"
  ],
  "category": "rpg",
  "desc": "Bermain casino ke liye judi",
  "usage": ".casino <jumlah>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/casino", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/casino.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "casino",
    alias: ["judi", "gamble"],
    category: "rpg",
    description: "Bermain casino ke liye judi",
    usage: ".casino <jumlah>",
    example: ".casino 10000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const args = m.args || [];
  
    let bet = args[0];
  
    if (!bet) {
      let txt = `🎰 *LAS VEGAS KELILING* 🎰\n\n`;
      txt += `Khush aamdeed di Kasino! Chahte hain ngadu nasib sama bandar?\n\n`;
      txt += `*Cara Taruhan:*\n`;
      txt += `👉 \`${m.prefix}casino <jumlah>\`\n\n`;
      txt += `Contoh:\n`;
      txt += `👉 \`${m.prefix}casino 10000\`\n`;
      txt += `👉 \`${m.prefix}casino all\` (Nekat bener!)`;
      return m.reply(txt);
    }
  
    if (/^all$/i.test(bet)) {
      bet = user.koin || 0;
    } else {
      bet = parseInt(bet);
    }
  
    if (isNaN(bet) || bet < 1000) {
      return m.reply(`Hadeh... chahte hain judi kok modal receh? 💸\nMinimal taruhan di sini *Rp 1.000* bro!`);
    }
  
    if (bet > (user.koin || 0)) {
      return m.reply(`Mat ngutang bos! 😂\nUang lu sirf *Rp ${(user.koin || 0).toLocaleString("id-ID")}* tapi sok-sokan taruhan *Rp ${bet.toLocaleString("id-ID")}*.\nSana kerja dulu!`);
    }
  
    await m.react("🎰");
    await m.reply(`🎲 Bandar mengocok dadu aur memutar roda Roulette... Tahan napas lu!`);
    await new Promise((r) => setTimeout(r, 2500));
  
    const playerScore = Math.floor(Math.random() * 100);
    const botScore = Math.floor(Math.random() * 100);
  
    let result, emoji, moneyChange, bandarTaunt;
  
    if (playerScore > botScore) {
      result = "MENANG!";
      emoji = "🎉";
      moneyChange = bet;
      user.koin = (user.koin || 0) + bet;
      bandarTaunt = `"Cih! Kebetulan doang lu hoki kali ye." - *Bandar* 😒`;
    } else if (playerScore < botScore) {
      result = "KALAH TELAK!";
      emoji = "💸";
      moneyChange = -bet;
      user.koin = (user.koin || 0) - bet;
      bandarTaunt = `"AHAHA! Udah miskin makin miskin lu! Pulang sana!" - *Bandar* 😈`;
    } else {
      result = "SERI!";
      emoji = "🤝";
      moneyChange = 0;
      bandarTaunt = `"Hoo... Imbang ya? Boleh bhi nyali lu." - *Bandar* 👀`;
    }
  
    db.save();
  
    await m.react(emoji);
  
    let txt = `🎰 *MEJA KASINO DITUTUP!* 🎰\n\n`;
    txt += `*Papan Skor:*\n`;
    txt += `👤 Poin Lu: *${playerScore}*\n`;
    txt += `🤖 Poin Bandar: *${botScore}*\n\n`;
    txt += `*Nateeja: ${emoji} ${result}*\n`;
    if (moneyChange !== 0) {
      txt += `Paise Bandar: *${moneyChange > 0 ? "+" : ""}Rp ${moneyChange.toLocaleString("id-ID")}*\n\n`;
    } else {
      txt += `Paise Wapis (Balik Modal)\n\n`;
    }
    txt += `${bandarTaunt}\n\n`;
    txt += `*Sisa Balance Lu:* Rp ${(user.koin || 0).toLocaleString("id-ID")}`;
  
    m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
