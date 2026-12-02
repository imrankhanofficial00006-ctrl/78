// cr: Abdul MD
// rpg/arena — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/arena.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "arena",
  "command": [
    "arena",
    "pvp",
    "battle",
    "fight"
  ],
  "category": "rpg",
  "desc": "Bertarung di arena PvP",
  "usage": ".arena <@user>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 180,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/arena", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/arena.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "arena",
    alias: ["pvp", "battle", "fight"],
    category: "rpg",
    description: "Bertarung di arena PvP",
    usage: ".arena <@user>",
    example: ".arena @user",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 180,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender;
    if (!mentioned) {
      let txt = `⚔️ *ARENA GLADIATOR* ⚔️\n\n`;
      txt += `Ayo tantang dost aap ke liye duel di arena kak!\n\n`;
      txt += `*Cara Menantang:*\n`;
      txt += `🗡️ \`${m.prefix}arena @user\`\n`;
      txt += `🗡️ Ya reply paigham dia ke sath \`${m.prefix}arena\`\n\n`;
      txt += `> _⚠️ Hati-hati kak, agar haar gaye koin aap bakal berkurang 20%!_`;
      return m.reply(txt);
    }
  
    if (mentioned === m.sender) {
      return m.reply(`Aduh kak, masa aap chahte hain mukulin diri sendiri? Talash karein lawan jo lain yuk! 😂`);
    }
  
    const opponent = db.getUser(mentioned);
    if (!opponent) {
      return m.reply(`Lawan jo aap tag abhi nahi terdaftar di database hum nih kak!`);
    }
  
    if (!opponent.rpg) opponent.rpg = {};
  
    const myHealth = user.rpg.health || 100;
    const myAttack = (user.rpg.attack || 10) + (user.level || 1) * 2;
    const myDefense = (user.rpg.defense || 5) + (user.level || 1);
  
    const oppHealth = opponent.rpg.health || 100;
    const oppAttack = (opponent.rpg.attack || 10) + (opponent.level || 1) * 2;
    const oppDefense = (opponent.rpg.defense || 5) + (opponent.level || 1);
  
    await m.react("⚔️");
    await m.reply(`⚔️ *PERTARUNGAN DIMULAI!* ⚔️\n\n@${m.sender.split("@")[0]} menerjang ke arah @${mentioned.split("@")[0]}!\nSemoga kamyab ya kak! 🔥`, { mentions: [m.sender, mentioned] });
    await new Promise((r) => setTimeout(r, 2000));
  
    let myHp = myHealth;
    let oppHp = oppHealth;
    let round = 0;
    let battleLog = [];
  
    while (myHp > 0 && oppHp > 0 && round < 10) {
      round++;
  
      const myDmg = Math.max(5, myAttack - oppDefense + Math.floor(Math.random() * 10));
      oppHp -= myDmg;
      battleLog.push(`🔥 Aap melancarkan serangan kuat: *-${myDmg} HP*`);
  
      if (oppHp <= 0) break;
  
      const oppDmg = Math.max(5, oppAttack - myDefense + Math.floor(Math.random() * 10));
      myHp -= oppDmg;
      battleLog.push(`💢 Lawan membalas ke sath keras: *-${oppDmg} HP*`);
    }
  
    const isWin = myHp > oppHp;
  
    let txt = `⚔️ *Nateeja PERTARUNGAN* ⚔️\n\n`;
    txt += `*📊 Kondisi Akhir:*\n`;
    txt += `🧑 Aap: *${Math.max(0, myHp)}/${myHealth} HP*\n`;
    txt += `👤 Lawan: *${Math.max(0, oppHp)}/${oppHealth} HP*\n`;
    txt += `🔄 Durasi: *${round} Ronde*\n\n`;
  
    txt += `📜 *Cuplikan Pertarungan:*\n`;
    txt += battleLog
      .slice(-6)
      .map((l) => `> ${l}`)
      .join("\n");
    txt += `\n\n`;
  
    if (isWin) {
      const expReward = 300 + (opponent.level || 1) * 50;
      const goldReward = Math.floor((opponent.koin || 0) * 0.1);
  
      user.koin = (user.koin || 0) + goldReward;
      opponent.koin = Math.max(0, (opponent.koin || 0) - goldReward);
  
      await addExpWithLevelCheck(sock, m, db, user, expReward);
  
      txt += `🏆 *KEMENANGAN TELAH DIRAIH!* 🎉\n`;
      txt += `Wah hebat banget kak! Ye hadiah se arena:\n`;
      txt += `✨ EXP: *+${expReward}*\n`;
      txt += `💰 Koin Jarahan: *+Rp ${goldReward.toLocaleString()}*`;
  
      await m.react("🏆");
    } else {
      const goldLoss = Math.floor((user.koin || 0) * 0.2);
      user.koin = Math.max(0, (user.koin || 0) - goldLoss);
  
      txt += `💀 *SAYANG SEKALI, Aap Haar gaye...* 💔\n`;
      txt += `Mat sedih kak, baad mein koshish karein dobara ya!\n`;
      txt += `💸 Koin Terjatuh: *-Rp ${goldLoss.toLocaleString()}*`;
  
      await m.react("💀");
    }
  
    db.setUser(m.sender, user);
    db.setUser(mentioned, opponent);
    db.save();
  
    return m.reply(txt, { mentions: [m.sender, mentioned] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
