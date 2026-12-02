// cr: Abdul MD
// game/kyubigame — satu file: metadata + kode feature (gabungan se engine3/plugins/game/kyubigame.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kyubigame",
  "command": [
    "kyubigame",
    "kyubi",
    "naruto",
    "shinobi"
  ],
  "category": "game",
  "desc": "Jelajahi dunia shinobi aur hadapi musuh Ninja terkuat",
  "usage": ".kyubigame",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/kyubigame", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kyubigame.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "kyubigame",
      alias: ["kyubi", "naruto", "shinobi"],
      category: "game",
      description: "Jelajahi dunia shinobi aur hadapi musuh Ninja terkuat",
      usage: ".kyubigame",
      example: ".kyubigame",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true,
  };
  
  const LOCATIONS = [
      {
          id: 1,
          name: "🍃 Desa Konoha",
          levelReq: 1,
          monsters: [
              "Genin Pemula",
              "Bandit Liar",
              "Anjing Hutan",
              "Ninja Pengintai",
          ],
          minReward: 100,
          maxReward: 300,
          dropChance: 40,
      },
      {
          id: 2,
          name: "🌳 Hutan Kematian",
          levelReq: 5,
          monsters: [
              "Ninja Otogakure",
              "Harimau Raksasa",
              "Lipan Racun",
              "Ular Orochimaru",
          ],
          minReward: 250,
          maxReward: 500,
          dropChance: 45,
      },
      {
          id: 3,
          name: "☁️ Padang Petir",
          levelReq: 10,
          monsters: [
              "Ninja Kumo",
              "Samurai Besi",
              "Burung Hantu Petir",
              "Serigala Listrik",
          ],
          minReward: 400,
          maxReward: 800,
          dropChance: 50,
      },
      {
          id: 4,
          name: "🦇 Gua Akatsuki",
          levelReq: 15,
          monsters: [
              "Klon Zetsu Putih",
              "Kelelawar Beracun",
              "Boneka Sasori",
              "Ninja Pelarian",
          ],
          minReward: 600,
          maxReward: 1200,
          dropChance: 55,
      },
      {
          id: 5,
          name: "🌊 Lembah Akhir",
          levelReq: 25,
          monsters: [
              "Ninja Pembunuh",
              "Mizukage Klon",
              "Uchiha Hantu",
              "Patung Golem",
          ],
          minReward: 900,
          maxReward: 1700,
          dropChance: 60,
      },
      {
          id: 6,
          name: "💥 Medan Perang Shinobi",
          levelReq: 35,
          monsters: [
              "Zetsu Raksasa",
              "Edo Tensei Kage",
              "Shinobi Undead",
              "Pasukan Klon",
          ],
          minReward: 1300,
          maxReward: 2400,
          dropChance: 65,
      },
      {
          id: 7,
          name: "🦊 Kurama's Cage",
          levelReq: 50,
          monsters: [
              "Chakra Ekor Sembilan",
              "Kyubi Liar",
              "Kurama Kegelapan",
              "Roh Bijuu",
          ],
          minReward: 2500,
          maxReward: 4500,
          dropChance: 75,
      }
  ];
  
  const LOOT_TABLE = [
      { item: "kunai", chance: 40, qty: [2, 5], icon: "🗡️" },
      { item: "shuriken", chance: 35, qty: [3, 6], icon: "⚔️" },
      { item: "chakra", chance: 30, qty: [1, 3], icon: "🌀" },
      { item: "scroll", chance: 15, qty: [1, 2], icon: "📜" },
      { item: "bowlramen", chance: 20, qty: [1, 2], icon: "🍜" },
  ];
  
  async function handler(m, { sock }) {
      try {
          const db = getDatabase();
          const user = db.getUser(m.sender);
  
          if (!user.rpg) user.rpg = {};
          if (!user.rpg.attack) user.rpg.attack = 10;
          if (!user.rpg.health) user.rpg.health = 100;
          if (!user.rpg.maxHealth) user.rpg.maxHealth = 100;
          if (!user.rpg.stamina) user.rpg.stamina = 100;
          if (!user.rpg.maxStamina) user.rpg.maxStamina = 100;
          if (!user.inventory) user.inventory = {};
  
          const session = user.rpg.kyubigame_session || null;
          const userLevel = user.level || 1;
  
          if (session) {
              const SESSION_TIMEOUT = 5 * 60 * 1000;
              if (Date.now() - session.time > SESSION_TIMEOUT) {
                  delete user.rpg.kyubigame_session;
                  db.save();
              } else {
                  return m.reply(
                      `⚔️ *MISI SHINOBI Abhi bhi On*\n\n` +
                      `Aap abhi bhi berada di medan pertempuran!\n` +
                      `> Paigham ko reply karein terakhir bot ke sath (\`serang\` / \`lari\`) ya batalkan misi (ketik \`cancel\`).`,
                  );
              }
          }
  
          const available = LOCATIONS.filter((d) => userLevel >= d.levelReq);
          if (available.length === 0) {
              return m.reply(
                  `❌ *LEVEL TERLALU RENDAH*\n\n> Level aap waqt ye hai *${userLevel}*. Aap butuh minimal level *1* ke liye memulai petualangan shinobi.`,
              );
          }
  
          user.rpg.kyubigame_session = {
              stage: "lobi",
              time: Date.now(),
          };
          db.save();
  
          let txt = `⛩️ *LOBI SHINOBI*\n\n`;
          txt += `📊 *Aadad-o-shumar Shinobi:*\n`;
          txt += `> Level: *${userLevel}*\n`;
          txt += `> Stamina: *${user.rpg.stamina ?? 100}/100*\n\n`;
          txt += `Chunein lokasi misi jo chahte hain aap jelajahi:\n\n`;
  
          for (const d of LOCATIONS) {
              if (userLevel >= d.levelReq) {
                  txt += `🔓 *${d.id}.* ${d.name} (Lv ${d.levelReq}+)\n`;
              } else {
                  txt += `> 🔒 *${d.id}.* ${d.name} (Butuh Lv ${d.levelReq})\n`;
              }
          }
          txt += `\n> 💡 Paigham ko reply karein ye ke sath *number* lokasi misi (misaal: \`1\`) ya ketik \`cancel\` ke liye bahir niklein.`;
  
          return m.reply(txt);
      } catch (error) {
          console.error(error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function kyubigameAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      const user = db.getUser(m.sender);
  
      if (!user || !user.rpg || !user.rpg.kyubigame_session) return false;
  
      const session = user.rpg.kyubigame_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.rpg.kyubigame_session;
          db.save();
          await m.reply(
              `⏰ *MISI KEDALUWARSA*\n\n> Sesi misi shinobi aap ho chuka hangus kyunke nahi on selama 5 minute.`,
          );
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
      const userLevel = user.level || 1;
  
      if (text === "batal" || text === "cancel" || text === "keluar") {
          delete user.rpg.kyubigame_session;
          db.save();
          await m.reply(`🚪 Aap kamyab membatalkan misi aur wapis ke desa ke sath selamat.`);
          return true;
      }
  
      if (session.stage === "lobi") {
          const choiceId = parseInt(text);
          if (isNaN(choiceId)) return false;
  
          const location = LOCATIONS.find((d) => d.id === choiceId);
  
          if (!location) {
              await m.reply(
                  `❌ *MISI Nahi VALID*\n\n> Lokasi number ${choiceId} nahi maujood hai di peta shinobi.`,
              );
              return true;
          }
  
          if (userLevel < location.levelReq) {
              await m.reply(
                  `🔒 *MISI TERKUNCI*\n\n> Level aap (*Lv ${userLevel}*) abhi nahi cukup ke liye memasuki *${location.name}*.\n> Aap butuh minimal *Lv ${location.levelReq}*.`,
              );
              return true;
          }
  
          const staminaCost = 30;
          user.rpg.stamina = user.rpg.stamina ?? 100;
  
          if (user.rpg.stamina < staminaCost) {
              await m.reply(
                  `⚡ *CHAKRA/STAMINA Nahi CUKUP*\n\n` +
                  `Aap butuh setidaknya *${staminaCost} stamina* ke liye dakhil hon.\n` +
                  `Sisa stamina aap waqt ye sirf *${user.rpg.stamina}*.\n\n` +
                  `> 💡 *Tips:* Istemal karein command \`.rest\` ya batalkan dulu (ketik \`cancel\`).`,
              );
              return true;
          }
  
          user.rpg.stamina -= staminaCost;
          const monster =
              location.monsters[Math.floor(Math.random() * location.monsters.length)];
          const monsterPower = location.levelReq * 10 + Math.floor(Math.random() * 30);
  
          user.rpg.kyubigame_session = {
              stage: "encounter",
              locationId: location.id,
              locationName: location.name,
              levelReq: location.levelReq,
              monster: monster,
              monsterPower: monsterPower,
              maxReward: location.maxReward,
              minReward: location.minReward,
              dropChance: location.dropChance,
              time: Date.now(),
          };
  
          db.save();
  
          await m.react("⛩️");
          let txt = `⛩️ *MEMASUKI AREA MISI*\n\n`;
          txt += `Aap melompat perlahan menyusuri *${location.name}*...\n`;
          txt += `> ⚡ Stamina berkurang *${staminaCost}*\n\n`;
          txt += `Tiba-tiba, seorang *👹 ${monster}* melesat se kegelapan aur menghadang jalanmu!\n\n`;
          txt += `*⚔️ APA Jo Chahte hain Aap LAKUKAN?*\n`;
          txt += `> Paigham ko reply karein ye ke sath \`serang\` ke liye melawan\n`;
          txt += `> Paigham ko reply karein ye ke sath \`lari\` ke liye mundur (berisiko)`;
  
          await m.reply(txt);
          return true;
      }
  
      if (session.stage === "encounter") {
          if (text === "serang" || text === "attack" || text === "lawan") {
              const userPower =
                  (user.rpg.attack || 10) +
                  userLevel * 4 +
                  Math.floor(Math.random() * 20);
              const isWin = userPower >= session.monsterPower || Math.random() > 0.4;
  
              let reportText = "";
  
              if (isWin) {
                  const expReward =
                      150 * (session.levelReq / 2) + Math.floor(Math.random() * 200);
                  const ryoReward =
                      Math.floor(Math.random() * (session.maxReward - session.minReward)) +
                      session.minReward;
  
                  const droppedItems = [];
                  for (const loot of LOOT_TABLE) {
                      if (Math.random() * 100 < loot.chance * (session.dropChance / 50)) {
                          const qty =
                              Math.floor(Math.random() * (loot.qty[1] - loot.qty[0] + 1)) +
                              loot.qty[0];
                          user.inventory[loot.item] = (user.inventory[loot.item] || 0) + qty;
                          droppedItems.push(`${loot.icon} ${loot.item} (x${qty})`);
                      }
                  }
  
                  user.koin = (user.koin || 0) + ryoReward;
                  await addExpWithLevelCheck(sock, m, db, user, expReward);
  
                  reportText += `🎉 *MISI Kamyab!*\n\n`;
                  reportText += `Ke sath jutsu mematikan, aap kamyab mengalahkan *${session.monster}*!\n\n`;
                  reportText += `*🎁 HADIAH PENYELESAIAN MISI:*\n`;
                  reportText += `> ✨ EXP: *+${Math.floor(expReward)}*\n`;
                  reportText += `> 💰 Ryo (Koin): *+${ryoReward.toLocaleString()}*\n`;
  
                  if (droppedItems.length > 0) {
                      reportText += `\n*📦 BARANG JARAHAN SHINOBI:*\n`;
                      reportText += `> ${droppedItems.join("\n> ")}\n`;
                  }
  
                  await m.react("🏆");
              } else {
                  const ryoLoss = Math.floor((user.koin || 0) * 0.15);
                  user.koin = Math.max(0, (user.koin || 0) - ryoLoss);
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - 40);
  
                  reportText += `💀 *MISI Nakaam!*\n\n`;
                  reportText += `Kekuatanmu abhi nahi sebanding! *${session.monster}* memukul mundur dirimu ke sath telak.\n`;
                  reportText += `Aap kamyab menggunakan jutsu substitusi aur merangkak bahir niklein ke sath tubuh bhara hua luka.\n\n`;
                  reportText += `*💔 KERUGIAN:*\n`;
                  reportText += `> 💸 Paise jatuh: *-${ryoLoss.toLocaleString()} Ryo*\n`;
                  reportText += `> ❤️ Darah berkurang: *-40 HP*\n\n`;
                  reportText += `> 💡 *Tips:* Naikan levelmu, makan ramen, ya perkuat jutsumu!`;
  
                  await m.react("💀");
              }
  
              delete user.rpg.kyubigame_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else if (text === "lari" || text === "kabur" || text === "run") {
              const escapeChance = Math.random() > 0.5;
              let reportText = "";
  
              if (escapeChance) {
                  reportText += `🏃‍♂️ *Kamyab KABUR!*\n\n`;
                  reportText += `Aap melemparkan bom asap aur berlari sekuat tenaga. *${session.monster}* kehilangan jejakmu!\n`;
                  reportText += `Aap selamat baghair cedera, tapi petualangan ye sia-sia.`;
                  await m.react("💨");
              } else {
                  const hpLoss = 25;
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - hpLoss);
                  reportText += `💥 *Nakaam KABUR!*\n\n`;
                  reportText += `Kakimu tersandung jebakan ninja! *${session.monster}* mengejarmu aur mendaratkan serangannya di tubuhmu!\n\n`;
                  reportText += `*💔 KERUGIAN:*\n`;
                  reportText += `> ❤️ Darah berkurang: *-${hpLoss} HP*`;
                  await m.react("🩸");
              }
  
              delete user.rpg.kyubigame_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else {
              await m.reply(
                  `❓ *Command Nahi DIKENAL*\n\n` +
                  `> Reply karein ke sath \`serang\` ke liye melawan musuh.\n` +
                  `> Reply karein ke sath \`lari\` ke liye kabur.\n` +
                  `> Reply karein ke sath \`cancel\` agar chahte hain membatalkan misi.`,
              );
              return true;
          }
      }
  
      return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "kyubigameAnswerHandler", { enumerable: true, get: () => kyubigameAnswerHandler });
  return __hmExports
})
