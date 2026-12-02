// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';
import { sendRpgPreview } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: "duel",
  alias: [],
  category: "rpg",
  description: "Duel PvP ke sath player lain",
  usage: ".duel @user <bet>",
  example: ".duel @user 5000",
  isOwner: false,
  isPremium: false,
  isGroup: true,
  isPrivate: false,
  cooldown: 120,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const args = m.args || [];

  const target = m.mentionedJid?.[0] || m.quoted?.sender;
  const bet = parseInt(args[1]) || 1000;

  if (!target) {
    let txt = `⚔️ *DUEL TARUHAN* ⚔️\n\n`;
    txt += `Tantang dost aap ke liye duel ke sath paise taruhan kak!\n\n`;
    txt += `*Cara Menantang:*\n`;
    txt += `👉 \`.duel @user 5000\`\n`;
    txt += `_(Artinya aap ngajak dia duel ke sath taruhan Rp 5.000)_`;
    return m.reply(txt);
  }

  if (target === m.sender) {
    return m.reply(`Hihihi kak, masak aap chahte hain ngajak berantem sama cermin? Tag dost jo lain yuk! 😂`);
  }

  if (bet < 1000) {
    return m.reply(`Wah taruhannya kekecilan kak! Minimal paise taruhan banayein duel wo *Rp 1.000* ya! 💸`);
  }

  const player1 = db.getUser(m.sender);
  const player2 = db.getUser(target) || db.setUser(target);

  if ((player1.koin || 0) < bet) {
    return m.reply(`Aduh kak, balance aap nggak cukup banayein pasang taruhan segitu!\nKoin aap abhi: *Rp ${(player1.koin || 0).toLocaleString("id-ID")}*`);
  }

  if ((player2.koin || 0) < bet) {
    return m.reply(`Yah kak, sepertinya balance lawan aap nggak cukup banayein meladeni taruhan ye. Talash karein lawan lain ya turunin taruhannya ya!`);
  }

  if (!player1.rpg) player1.rpg = {};
  if (!player2.rpg) player2.rpg = {};

  player1.rpg.health = player1.rpg.health || 100;
  player2.rpg.health = player2.rpg.health || 100;

  if (player1.rpg.health < 30) {
    return m.reply(`Eh intezar karein kak! Darah aap sekarat banget (*${player1.rpg.health} HP*). Minimal zaroori hai punya *30 HP* banayein ikut duel. Istirahat dulu yuk! 💉`);
  }

  await sendRpgPreview(sock, m.chat, `⚔️ *DUEL DIMULAI!* ⚔️\n\n@${m.sender.split("@")[0]} ke sath berani menantang @${target.split("@")[0]}!\n💰 Total Taruhan di Tengah: *Rp ${(bet * 2).toLocaleString("id-ID")}*`, "⚔️ ARENA DUEL", "Bertarung!", { quoted: m });

  await new Promise((r) => setTimeout(r, 2000));

  const p1Power = (player1.rpg.level || 1) * 10 + Math.random() * 50;
  const p2Power = (player2.rpg.level || 1) * 10 + Math.random() * 50;

  const winner = p1Power > p2Power ? m.sender : target;
  const loser = winner === m.sender ? target : m.sender;
  const winnerData = winner === m.sender ? player1 : player2;
  const loserData = winner === m.sender ? player2 : player1;

  winnerData.koin = (winnerData.koin || 0) + bet;
  loserData.koin = (loserData.koin || 0) - bet;
  loserData.rpg.health = Math.max(0, (loserData.rpg.health || 100) - 20);

  const expGain = 500;
  await addExpWithLevelCheck(sock, { ...m, sender: winner }, db, winnerData, expGain);

  db.save();

  let txt = `⚔️ *Nateeja DUEL BERDARAH* ⚔️\n\n`;
  txt += `🏆 *Pemenang:* @${winner.split("@")[0]}\n`;
  txt += `💀 *Haar gaye:* @${loser.split("@")[0]} (Mundur ke sath luka parah)\n\n`;
  txt += `🎁 *Pemenang Berhak Membawa Pulang:*\n`;
  txt += `> 💰 Paise Taruhan Lawan: *+Rp ${bet.toLocaleString("id-ID")}*\n`;
  txt += `> Bonus EXP Pertarungan: *+${expGain} EXP*`;

  await sendRpgPreview(sock, m.chat, txt, "⚔️ ARENA DUEL", "Hasil Duel!", { quoted: m });
}

export default rpgPlugin(pluginConfig, handler);
