// cr: Abdul MD
// game/bns — satu file: metadata + kode feature (gabungan se engine7/plugins/game/bns.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "benaratausalah",
  "command": [
    "benaratausalah",
    "bata",
    "benarsalah",
    "bors"
  ],
  "category": "game",
  "desc": "Game benar ya salah — jawab pertanyaan ke sath",
  "usage": ".benaratausalah",
  "owner": false,
  "group": true,
  "private": true,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/bns", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bns.js'
  const __hmExports = {};
  // plugins/benaratausalah.js
  const pluginConfig = {
    name: "benaratausalah",
    alias: ['bata', 'benarsalah', 'bors'],
    category: "game",
    description: "Game benar atau salah — jawab pertanyaan dengan 'benar' / 'salah'",
    usage: ".benaratausalah",
    example: ".benaratausalah",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const API_BASE = "https://api.synoxcloud.xyz/games/benaratausalah";
  const API_KEY = "FREE";
  
  // Sesi game per chat: Map<chatId, { sawal, jawab, timeout, startAt }>
  const sessions = new Map();
  
  const TIMEOUT_MS = 30_000; // 30 second
  const POIN_BENAR = 10;
  const POIN_SALAH = -5;
  
  // Save karein skor per user: Map<jid, poin>
  const skor = new Map();
  
  /* ========== AMBIL SOAL ========== */
  async function fetchSoal() {
    const url = `${API_BASE}?apikey=${API_KEY}`;
    const res = await fetch(url);
  
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`API HTTP ${res.status}: ${body.slice(0, 200)}`);
    }
  
    const json = await res.json();
  
    if (!json?.status || !json?.result) {
      throw new Error(`Response ghalat hai: ${JSON.stringify(json).slice(0, 200)}`);
    }
  
    const { question, answer } = json.result;
    if (!question || !answer) {
      throw new Error("Soal ya jawab khali se API.");
    }
  
    return {
      question: String(question).trim(),
      answer: String(answer).toLowerCase().trim(), // "sahi" / "ghalat"
    };
  }
  
  /* ========== NORMALISASI ========== */
  function normalizeJawaban(str) {
    return String(str || "")
      .toLowerCase()
      .trim()
      .replace(/[^\w]/g, "");
  }
  
  /* ========== HANDLER ========== */
  async function handler(m, ctx = {}) {
    const conn = ctx.conn || ctx.client || ctx.sock || m?.conn || m?.client;
    const usedPrefix = ctx.usedPrefix ?? ctx.prefix ?? m?.prefix ?? ".";
    const command = ctx.command ?? ctx.cmd ?? m?.command ?? "benaratausalah";
    const chatId = m.chat || m.key?.remoteJid;
  
    try {
      const sender = m.sender || m.key?.participant || m.key?.remoteJid;
      const teks = String(ctx.text ?? m?.text ?? m?.body ?? "").trim().toLowerCase();
  
      // Buang prefix + command agar abhi bhi maujood hai
      let arg = teks;
      if (arg.startsWith(usedPrefix)) arg = arg.slice(usedPrefix.length);
      const parts = arg.split(/\s+/);
      if (parts[0]?.toLowerCase() === command.toLowerCase()) parts.shift();
      arg = parts.join(" ").trim();
  
      // ====== Check karein SUB-COMMAND: .bata skor / .bata reset ======
      if (arg === "skor" || arg === "score") {
        if (!skor.size) return m.reply("📊 Abhi nahi maujood hai jo punya skor.");
        const sorted = [...skor.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
        let txt = `🏆 *Top 10 Skor Sahi/Ghalat*\n\n`;
        sorted.forEach(([jid, p], i) => {
          txt += `${i + 1}. @${jid.split("@")[0]} — *${p}* poin\n`;
        });
        return conn.sendMessage(
          chatId,
          { text: txt, mentions: sorted.map(([jid]) => jid) },
          { quoted: m }
        );
      }
  
      if (arg === "reset" && skor.size) {
        skor.clear();
        return m.reply("♻️ Sab skor direset.");
      }
  
      // ====== Check karein Jawab USER (agar maujood hai sesi on) ======
      if (sessions.has(chatId)) {
        const sesi = sessions.get(chatId);
        const jawabanUser = normalizeJawaban(arg);
  
        // Sirf proses agar user bhejein "sahi" ya "ghalat"
        if (jawabanUser === "benar" || jawabanUser === "salah" || jawabanUser === "b" || jawabanUser === "s") {
          clearTimeout(sesi.timeout);
          sessions.delete(chatId);
  
          // Normalisasi B/S -> sahi/ghalat
          let final = jawabanUser;
          if (jawabanUser === "b") final = "benar";
          if (jawabanUser === "s") final = "salah";
  
          const benar = final === sesi.answer;
          const deltaPoin = benar ? POIN_BENAR : POIN_SALAH;
          const poinSekarang = (skor.get(sender) || 0) + deltaPoin;
          skor.set(sender, poinSekarang);
  
          if (benar) {
            return conn.sendMessage(
              chatId,
              {
                text:
                  `✅ *Sahi!*\n\n` +
                  `📖 Soal: _${sesi.question}_\n` +
                  `🎯 Jawab: *${sesi.answer}*\n` +
                  `🎉 +${POIN_BENAR} poin\n` +
                  `📊 Total: *${poinSekarang}* poin\n\n` +
                  `_Ketik *${usedPrefix}${command}* ke liye soal berikutnya._`,
                mentions: [sender],
              },
              { quoted: m }
            );
          } else {
            return conn.sendMessage(
              chatId,
              {
                text:
                  `❌ *Ghalat!*\n\n` +
                  `📖 Soal: _${sesi.question}_\n` +
                  `👤 Jawabanmu: *${final}*\n` +
                  `🎯 Jawab sahi: *${sesi.answer}*\n` +
                  `💧 ${POIN_SALAH} poin\n` +
                  `📊 Total: *${poinSekarang}* poin\n\n` +
                  `_Ketik *${usedPrefix}${command}* ke liye soal berikutnya._`,
                mentions: [sender],
              },
              { quoted: m }
            );
          }
        }
        // Agar nahi hai jawab valid, aage barhein banayein soal naya
      }
  
      // ====== Shuru karein SOAL Naya ======
      // Bersihkan sesi purana agar maujood hai
      if (sessions.has(chatId)) {
        clearTimeout(sessions.get(chatId).timeout);
        sessions.delete(chatId);
      }
  
      await m.reply("🎲 Mengambil soal...");
  
      let soal;
      try {
        soal = await fetchSoal();
      } catch (e) {
        return m.reply(`❌ Nakaam mengambil soal:\n${e.message}`);
      }
  
      const pesan =
        `🎯 *Sahi Ya Ghalat*\n\n` +
        `📖 *${soal.question}*\n\n` +
        `💬 Jawab ke sath: *sahi* / *ghalat*\n` +
        `⏱️ Waqt: *30 second*\n` +
        `🏆 Sahi: +${POIN_BENAR} | Ghalat: ${POIN_SALAH}\n\n` +
        `_Ketik langsung di chat baghair prefix._`;
  
      await conn.sendMessage(chatId, { text: pesan }, { quoted: m });
  
      // Set timer timeout
      const timeout = setTimeout(() => {
        if (sessions.has(chatId)) {
          sessions.delete(chatId);
          conn
            .sendMessage(chatId, {
              text:
                `⏰ *Waqt khatam!*\n\n` +
                `📖 Soal: _${soal.question}_\n` +
                `🎯 Jawab: *${soal.answer}*\n\n` +
                `_Ketik *${usedPrefix}${command}* ke liye soal naya._`,
            })
            .catch(() => {});
        }
      }, TIMEOUT_MS);
  
      // Save karein sesi
      sessions.set(chatId, {
        question: soal.question,
        answer: soal.answer,
        timeout,
        startAt: Date.now(),
      });
    } catch (err) {
      console.error("[benaratausalah] ERROR:", err);
      try {
        await m.reply(`❌ Error:\n${err.message || err}`);
      } catch (_) {}
    }
  }
  
  async function answerHandler(m, sock) {
    const chatId = m.chat || m.key?.remoteJid;
    if (!chatId || !sessions.has(chatId)) return false;
    const raw = String(m.body || m.text || "").trim();
    if (!raw || raw.startsWith(".")) return false;
  
    const sesi = sessions.get(chatId);
    const jawabanUser = normalizeJawaban(raw);
    if (!['benar', 'salah', 'b', 's'].includes(jawabanUser)) return false;
  
    clearTimeout(sesi.timeout);
    sessions.delete(chatId);
  
    const sender = m.sender || m.key?.participant || m.key?.remoteJid;
    const final = jawabanUser === 'b' ? 'benar' : jawabanUser === 's' ? 'salah' : jawabanUser;
    const benar = final === sesi.answer;
    const deltaPoin = benar ? POIN_BENAR : POIN_SALAH;
    const poinSekarang = (skor.get(sender) || 0) + deltaPoin;
    skor.set(sender, poinSekarang);
    const usedPrefix = m.prefix || '.';
    const command = 'benaratausalah';
    const client = sock || m.conn || m.client;
  
    if (!client?.sendMessage) return false;
    const text = benar
      ? `✅ *Sahi!*\n\n📖 Soal: _${sesi.question}_\n🎯 Jawab: *${sesi.answer}*\n🎉 +${POIN_BENAR} poin\n📊 Total: *${poinSekarang}* poin\n\n_Ketik *${usedPrefix}${command}* ke liye soal berikutnya._`
      : `❌ *Ghalat!*\n\n📖 Soal: _${sesi.question}_\n👤 Jawabanmu: *${final}*\n🎯 Jawab sahi: *${sesi.answer}*\n💧 ${POIN_SALAH} poin\n📊 Total: *${poinSekarang}* poin\n\n_Ketik *${usedPrefix}${command}* ke liye soal berikutnya._`;
    await client.sendMessage(chatId, { text, mentions: sender ? [sender] : [] }, { quoted: m });
    return true;
  }
  
  
  const __hmDefault = { config: pluginConfig, handler, answerHandler };
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
