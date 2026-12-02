// cr: Abdul MD
// rpg/jadian2 — satu file: metadata + kode feature (gabungan se engine7/plugins/rpg/jadian2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tembak2",
  "command": [
    "tembak2",
    "terima2",
    "tolak2",
    "putus2",
    "pasangan2"
  ],
  "category": "rpg",
  "desc": "Feature hubungan: tembak, terima, tolak, putus, aur check karein pasangan",
  "usage": ".tembak @tag\\n.terima\\n.tolak\\n.putus\\n.pasangan",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/jadian2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jadian2.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const kataTembak = [
    `Hai.
  
  Main chahte hain jujur tentang sesuatu.
  
  Selama ye main merasa nyaman waqt ngobrol aur menghabiskan waqt denganmu.
  
  Main punya perasaan zyada se sekadar dost.
  
  Jadi...
  
  Maukah aap menjadi pasanganku? ❤️`,
  
    `Main nahi pandai merangkai kata.
  
  Tapi main chahte hain mengatakan apa jo sebenarnya main rasakan.
  
  Semakin purana mengenalmu, semakin main sadar agar aap hai shakhs jo spesial bagiku.
  
  Kyunke wo main memberanikan diri ke liye bertanya.
  
  Maukah aap menjadi pasanganku? 💖`,
  
    `Awalnya main menganggap hum sirf dost biasa.
  
  Namun waqt bana raha perasaanku berubah.
  
  Aap selalu kamyab bana raha hariku terasa zyada baik.
  
  Din ye main chahte hain jujur.
  
  Main menyukaimu.
  
  Maukah aap menjadi pasanganku? 🌹`,
  
    `Di har waqt jo hum lalui bersama, main selalu menemukan alasan naya ke liye mengagumimu.
  
  Nahi hai kyunke aap sempurna.
  
  Tapi kyunke aap hai dirimu sendiri.
  
  Main nahi chahte hain terus menyimpan perasaan ye sendirian.
  
  Maukah aap menjadi pasanganku? ❤️`,
  
    `Mungkin ye terdengar tiba-tiba.
  
  Tapi main ho chuka cukup purana menyimpan perasaan ye.
  
  Main suka caramu berbicara.
  Main suka caramu bersikap.
  Aur main suka kehadiranmu.
  
  Jadi din ye main memilih ke liye jujur.
  
  Maukah aap menjadi pasanganku? 💕`,
  ];
  
  const pluginConfig = {
    name: "tembak2",
    alias: ["terima2", "tolak2", "putus2", "pasangan2"],
    category: "rpg",
    description: "Feature hubungan: tembak, terima, tolak, putus, aur check karein pasangan",
    usage:
      ".tembak @tag\n.terima\n.tolak\n.putus\n.pasangan",
    example: ".tembak @6281234567890",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function cleanJid(jid) {
    return String(jid || "").trim();
  }
  
  function numberOf(jid) {
    return cleanJid(jid).split("@")[0];
  }
  
  function getPending(user) {
    if (!user.rpg || typeof user.rpg !== "object") user.rpg = {};
    if (!user.rpg.tembak || typeof user.rpg.tembak !== "object") {
      user.rpg.tembak = null;
    }
    return user.rpg.tembak;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
  
    const user = db.getUser(m.sender) || db.setUser(m.sender);
    if (!user) return m.reply("❌ Data user aap nahi tersedia.");
  
    const cmd = String(m.command || "").toLowerCase().replace(/2$/, "");
  
    if (cmd === "tembak") {
      const who = cleanJid(m.mentionedJid?.[0] || m.quoted?.sender);
  
      if (!who) return m.reply("Tag shakhs jo chahte hain ditembak");
      if (who === m.sender) return m.reply("Ga sakta hai nembak diri sendiri 😅");
  
      const target = db.getUser(who);
      if (!target) return m.reply("Target nahi mila");
  
      if (user.jadian) return m.reply("Aap ho chuka punya pasangan 💔");
      if (target.jadian) return m.reply("Dia ho chuka punya pasangan 💔");
  
      // Save karein request di data user target, nahi hai global.db.
      // Ke sath begitu tetap memakai database Abdul MD aur ikut autosave.
      target.rpg = target.rpg || {};
      target.rpg.tembak = {
        from: m.sender,
        time: Date.now(),
      };
      db.setUser(who, target);
      db.save();
  
      const surat = kataTembak[Math.floor(Math.random() * kataTembak.length)];
  
      return m.reply(
        `💌 @${numberOf(m.sender)} menyatakan perasaannya kepada @${numberOf(who)}
  
  ${surat}
  
  ─────────────────
  
  Ketik *.terima* ke liye menerima
  Ketik *.tolak* ke liye menolak`,
        { mentions: [m.sender, who] },
      );
    }
  
    if (cmd === "terima") {
      const req = getPending(user);
  
      if (!req?.from) return m.reply("Nahi maujood hai jo menembak aap");
  
      const sender = db.getUser(req.from);
  
      if (!sender) {
        user.rpg.tembak = null;
        db.setUser(m.sender, user);
        db.save();
        return m.reply("Data pengirim nahi mila");
      }
  
      if (sender.jadian) {
        user.rpg.tembak = null;
        db.setUser(m.sender, user);
        db.save();
        return m.reply("Dia ho chuka memiliki pasangan");
      }
  
      user.jadian = true;
      user.pasangan = req.from;
      user.pacar = req.from;
      user.jadianTime = Date.now();
      user.rpg.tembak = null;
  
      sender.jadian = true;
      sender.pasangan = m.sender;
      sender.pacar = m.sender;
      sender.jadianTime = Date.now();
  
      db.setUser(m.sender, user);
      db.setUser(req.from, sender);
      db.save();
  
      return m.reply(
        `🎉 Selamat!
  
  ❤️ @${numberOf(req.from)}
  ❤️ @${numberOf(m.sender)}
  
  Kalian abhi resmi berpacaran 💍`,
        { mentions: [req.from, m.sender] },
      );
    }
  
    if (cmd === "tolak") {
      const req = getPending(user);
  
      if (!req?.from) return m.reply("Nahi maujood hai jo menembak aap");
  
      user.rpg.tembak = null;
      db.setUser(m.sender, user);
      db.save();
  
      return m.reply(`💔 @${numberOf(req.from)} ditolak`, {
        mentions: [req.from],
      });
    }
  
    if (cmd === "putus") {
      if (!user.jadian || !user.pasangan) {
        return m.reply("Aap ho raha nahi memiliki pasangan");
      }
  
      const pasangan = user.pasangan;
      const target = db.getUser(pasangan);
  
      user.jadian = false;
      user.pasangan = "";
      user.pacar = "";
      user.jadianTime = 0;
  
      if (target) {
        target.jadian = false;
        target.pasangan = "";
        target.pacar = "";
        target.jadianTime = 0;
        db.setUser(pasangan, target);
      }
  
      db.setUser(m.sender, user);
      db.save();
  
      return m.reply(
        `💔 Hubungan @${numberOf(m.sender)} aur @${numberOf(pasangan)} telah berakhir.`,
        { mentions: [m.sender, pasangan] },
      );
    }
  
    if (cmd === "pasangan") {
      if (!user.jadian || !user.pasangan) {
        return m.reply("Aap abhi nahi memiliki pasangan");
      }
  
      const waktu = Math.max(0, Date.now() - (user.jadianTime || Date.now()));
      const hari = Math.floor(waktu / 86400000);
      const jam = Math.floor(waktu / 3600000) % 24;
      const menit = Math.floor(waktu / 60000) % 60;
  
      return m.reply(
        `💖 *STATUS HUBUNGAN*
  
  👤 Pasangan:
  @${numberOf(user.pasangan)}
  
  📅 Purana Jadian:
  ${hari} Din ${jam} Ghanta ${menit} Minute`,
        { mentions: [user.pasangan] },
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
