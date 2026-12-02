// cr: Abdul MD
// rpg/marry — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/marry.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "marry",
  "command": [
    "marry",
    "nikah",
    "wedding"
  ],
  "category": "rpg",
  "desc": "Menikahi player lain",
  "usage": ".marry @user",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/marry", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/marry.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "marry",
    alias: ["nikah", "wedding", "propose"],
    category: "rpg",
    description: "Menikahi player lain",
    usage: ".marry @user",
    example: ".marry @user",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 60,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const target = m.mentionedJid?.[0] || m.quoted?.sender;
  
    if (!target) {
      let txt = `💒 *Note SIPIL RPG* 💒\n\n`;
      txt += `Chahte hain melamar ayang? Tag orangnya di sini!\n\n`;
      txt += `*Cara Melamar:*\n`;
      txt += `👉 \`${m.prefix}marry @user\`\n\n`;
      txt += `*Syarat:* \n`;
      txt += `💍 Biaya Nikah: *Rp 50.000*\n`;
      txt += `(Pastikan doi abhi nahi punya pasangan ya!)`;
      return m.reply(txt);
    }
  
    if (target === m.sender) {
      return m.reply(`Aduh kasihan banget jomblo kronis... Masa chahte hain nikah sama diri sendiri? Talash karein jodoh sana! 😭💔`);
    }
  
    const partner = db.getUser(target) || db.setUser(target);
    if (!partner.rpg) partner.rpg = {};
  
    if (user.rpg.spouse) {
      return m.reply(`HEH! Lu kan udah punya pasangan si @${user.rpg.spouse.split("@")[0]}!\nMau poligami? Di server ye nggak boleh! Cerai dulu gih sana istemal karein \`.divorce\` 😡🔪`, { mentions: [user.rpg.spouse] });
    }
  
    if (partner.rpg.spouse) {
      return m.reply(`Sakit tak berdarah... 🥀\n@${target.split("@")[0]} ternyata udah nikah sama shakhs lain!\nLangkahmu terhenti di *friendzone*...`, { mentions: [target] });
    }
  
    const marriageCost = 50000;
    if ((user.koin || 0) < marriageCost) {
      return m.reply(`Astaga... miskin kok nekat chahte hain nikah? 🤦‍♂️\nBiaya KUA aur katering *Rp 50.000*, tapi duit lu sirf *Rp ${(user.koin || 0).toLocaleString("id-ID")}*.\nKerja keras dulu bang!`);
    }
  
    user.koin -= marriageCost;
    user.rpg.spouse = target;
    user.rpg.marriedAt = Date.now();
    partner.rpg.spouse = m.sender;
    partner.rpg.marriedAt = Date.now();
  
    db.save();
  
    await m.react("💍");
  
    let txt = `💒 *PENGUMUMAN PERNIKAHAN!!* 💒\n\n`;
    txt += `Segenap penghuni server mengucapkan selamat kepada:\n\n`;
    txt += `👨‍💼/👰 @${m.sender.split("@")[0]}\n`;
    txt += `           💖 ke sath 💖\n`;
    txt += `👨‍💼/👰 @${target.split("@")[0]}\n\n`;
    txt += `🎉 *Wo RESMI MENJADI PASANGAN!* 🎉\n\n`;
    txt += `💍 Biaya Resepsi: *Rp -${marriageCost.toLocaleString("id-ID")}*\n\n`;
    txt += `> _"Semoga langgeng sampai akhir hayat server ye!" - Pendeta Bot_ 🥺💕`;
  
    await m.reply(txt, { mentions: [m.sender, target] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
