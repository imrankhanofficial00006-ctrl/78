// cr: Abdul MD
// group/anticustom — satu file: metadata + kode feature (gabungan se engine3/plugins/group/anticustom.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "anticustom",
  "command": [
    "anticustom",
    "antiaddcustom",
    "customanti"
  ],
  "category": "group",
  "desc": "Bikin AntiCustom lewat sesi tanya jawab per langkah",
  "usage": ".anticustom <on/off/list/add/del/metode/cancel>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/anticustom", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anticustom.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "anticustom",
    alias: ["antiaddcustom", "customanti"],
    category: "group",
    description: "Bikin AntiCustom lewat sesi tanya jawab per langkah",
    usage: ".anticustom <on/off/list/add/del/metode/cancel>",
    example: ".anticustom",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    isBotAdmin: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  if (!global.anticustomSessions) global.anticustomSessions = new Map();
  
  const SESSION_TIMEOUT = 10 * 60 * 1000;
  
  function normalizeRules(rules) {
    return Array.isArray(rules)
      ? rules.filter((rule) => rule && rule.pattern)
      : [];
  }
  
  function formatRule(rule, index) {
    const type = rule.type === "regex" ? "regex" : "contains";
    const action = rule.action || "remove";
    const title = rule.groupName || rule.name || "-";
    return `${index + 1}. *${title}*\n> pattern: \`${rule.pattern}\`\n> type: *${type}*\n> action: *${action}*`;
  }
  
  function getSessionKey(m) {
    return `${m.chat}:${m.sender}`;
  }
  
  function clearSession(sessionKey) {
    const session = global.anticustomSessions.get(sessionKey);
    if (session?.timeout) clearTimeout(session.timeout);
    global.anticustomSessions.delete(sessionKey);
  }
  
  function refreshSessionTimeout(sessionKey) {
    const session = global.anticustomSessions.get(sessionKey);
    if (!session) return;
    if (session.timeout) clearTimeout(session.timeout);
    session.timeout = setTimeout(() => {
      const current = global.anticustomSessions.get(sessionKey);
      if (current?.startedAt === session.startedAt) {
        global.anticustomSessions.delete(sessionKey);
      }
    }, SESSION_TIMEOUT);
  }
  
  function normalizeAction(action, fallback = "remove") {
    const value = String(action || fallback).toLowerCase();
    if (["kick", "remove", "delete", "hapus"].includes(value)) {
      return value === "delete" || value === "hapus" ? "remove" : value;
    }
    return fallback;
  }
  
  function formatAction(action) {
    return action === "kick" ? "kick member" : "hapus pesan";
  }
  
  function parsePatternAnswer(text) {
    const raw = String(text || "").trim();
    if (!raw) return { error: "Jawabannya abhi bhi khali." };
  
    if (/^regex\s*:/i.test(raw)) {
      const pattern = raw.replace(/^regex\s*:/i, "").trim();
      if (!pattern) return { error: "Regex khali. Isi baad `regex:` ya." };
      try {
        new RegExp(pattern, "i");
      } catch {
        return { error: "Regex ghalat hai. Koshish karein check karein dobara polanya." };
      }
      return {
        type: "regex",
        patterns: [pattern],
      };
    }
  
    const cleaned = raw.replace(/^contains\s*:/i, "").trim();
    const patterns = [
      ...new Set(
        cleaned
          .split(/\n|,/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ];
  
    if (patterns.length === 0) {
      return { error: "Main abhi nahi sakta hai kata jo chahte hain dideteksi." };
    }
  
    return {
      type: "contains",
      patterns,
    };
  }
  
  function buildSummary(session) {
    return (
      `> Unwan: *${session.title}*\n` +
      `> Tipe deteksi: *${session.type}*\n` +
      `> Pattern: ${session.patterns.map((item) => `\`${item}\``).join(", ")}\n` +
      `> Action: *${formatAction(session.action)}*`
    );
  }
  
  async function sendPrompt(sock, m, text) {
    const sent = await sock.sendMessage(m.chat, { text }, { quoted: m });
    return sent?.key?.id || null;
  }
  
  async function startWizard(m, sock, mode, isFirstSetup = false) {
    const sessionKey = getSessionKey(m);
    const existing = global.anticustomSessions.get(sessionKey);
  
    if (existing) {
      await m.reply(
        `⚠️ Kamu masih punya sesi AntiCustom yang belum selesai.\n\n` +
          `> Balas pertanyaan terakhir bot untuk lanjut\n` +
          `> Atau batalkan dengan \`${m.prefix}anticustom cancel\``,
      );
      return;
    }
  
    const session = {
      chat: m.chat,
      sender: m.sender,
      step: "title",
      title: "",
      type: "contains",
      patterns: [],
      action: normalizeAction(mode, "remove"),
      promptId: null,
      startedAt: Date.now(),
      timeout: null,
    };
  
    global.anticustomSessions.set(sessionKey, session);
    refreshSessionTimeout(sessionKey);
  
    const intro = isFirstSetup
      ? `🛡️ *Khush aamdeed di setup AntiCustom*\n\n` +
        `Main akan bantu bikin AntiCustom per sesi, langkah demi langkah.\n\n` +
        `*Alurnya:*\n` +
        `1. Tentukan unwan rule\n` +
        `2. Isi kata ya pattern jo chahte hain dideteksi\n` +
        `3. Chunein action waqt terdeteksi\n` +
        `4. Konfirmasi detail akhir\n\n`
      : `🛡️ *Yuk add karein rule AntiCustom naya*\n\n`;
  
    session.promptId = await sendPrompt(
      sock,
      m,
      intro +
        `*Sawal 1/4*\n` +
        `Judulnya apa?\n\n` +
        `> Paigham ko reply karein ye ke sath unwan rule jo aap chahte hain\n` +
        `> Misaal: \`Anti Kata Kotor\``,
    );
  }
  
  function buildGuideMessage(m, status, mode, rules) {
    return (
      `🛡️ *ᴀɴᴛɪᴄᴜsᴛᴏᴍ*\n\n` +
      `> Status: *${status.toUpperCase()}*\n` +
      `> Mode default: *${normalizeAction(mode).toUpperCase()}*\n` +
      `> Total rule: *${rules.length}*\n\n` +
      `Agar chahte hain nambah AntiCustom dobara:\n` +
      `> \`${m.prefix}anticustom add\`\n\n` +
      `Agar chahte hain atur status:\n` +
      `> \`${m.prefix}anticustom on\`\n` +
      `> \`${m.prefix}anticustom off\`\n\n` +
      `Agar chahte hain dekhein ya delete karein rule:\n` +
      `> \`${m.prefix}anticustom list\`\n` +
      `> \`${m.prefix}anticustom del <unwan>\`\n\n` +
      `Agar chahte hain tabdeel karein mode default:\n` +
      `> \`${m.prefix}anticustom metode kick\`\n` +
      `> \`${m.prefix}anticustom metode remove\``
    );
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
    const groupData = db.getGroup(m.chat) || {};
    const rules = normalizeRules(groupData.anticustomRules);
    const mode = groupData.anticustomMode || "remove";
    const status = groupData.anticustom || "off";
    const sessionKey = getSessionKey(m);
  
    if (!sub) {
      if (rules.length === 0) {
        await startWizard(m, sock, mode, true);
        return;
      }
  
      await m.reply(buildGuideMessage(m, status, mode, rules));
      return;
    }
  
    if (sub === "add" || sub === "baru" || sub === "new" || sub === "buat") {
      await startWizard(m, sock, mode);
      return;
    }
  
    if (sub === "cancel" || sub === "batal") {
      if (!global.anticustomSessions.has(sessionKey)) {
        await m.reply("⚠️ Nahi maujood hai sesi AntiCustom jo ho raha berjalan.");
        return;
      }
      clearSession(sessionKey);
      await m.reply("✅ Sesi AntiCustom dibatalkan.");
      return;
    }
  
    if (sub === "on") {
      db.setGroup(m.chat, { anticustom: "on" });
      await m.reply("✅ *AntiCustom diaktifkan*");
      return;
    }
  
    if (sub === "off") {
      db.setGroup(m.chat, { anticustom: "off" });
      await m.reply("❌ *AntiCustom dinonaktifkan*");
      return;
    }
  
    if (sub === "metode") {
      const action = normalizeAction(args[1], "");
      if (!action) {
        await m.reply(
          "❌ Istemal karein: `.anticustom metode kick` ya `.anticustom metode remove`",
        );
        return;
      }
      db.setGroup(m.chat, { anticustom: "on", anticustomMode: action });
      await m.reply(
        `✅ *Mode default AntiCustom abhi ${action.toUpperCase()}*`,
      );
      return;
    }
  
    if (sub === "list") {
      if (rules.length === 0) {
        await m.reply("📋 Abhi nahi maujood hai rule AntiCustom di group ye.");
        return;
      }
      await m.reply(
        `📋 *ʟɪsᴛ ᴀɴᴛɪᴄᴜsᴛᴏᴍ*\n\n${rules.map(formatRule).join("\n\n")}`,
      );
      return;
    }
  
    if (sub === "del" || sub === "delete" || sub === "remove") {
      const name = args.slice(1).join(" ").trim().toLowerCase();
      if (!name) {
        await m.reply("❌ Format: `.anticustom del <unwan>`");
        return;
      }
  
      const nextRules = rules.filter((rule) => {
        const ruleName = String(rule.name || "").toLowerCase();
        const groupName = String(rule.groupName || "").toLowerCase();
        return !(
          ruleName === name ||
          groupName === name ||
          ruleName.startsWith(`${name} #`)
        );
      });
  
      if (nextRules.length === rules.length) {
        await m.reply(`❌ Rule ke sath unwan \`${name}\` nahi mila.`);
        return;
      }
  
      db.setGroup(m.chat, { anticustomRules: nextRules });
      await m.reply(`✅ Rule ke sath unwan \`${name}\` kamyab delete kiya gaya.`);
      return;
    }
  
    await m.reply(
      "❌ Subcommand ghalat hai. Istemal karein: on, off, list, add, del, metode, cancel",
    );
  }
  
  async function replyHandler(m, { sock }) {
    if (!m.quoted) return false;
    if (m.isCommand) return false;
  
    const sessionKey = getSessionKey(m);
    const session = global.anticustomSessions.get(sessionKey);
    if (!session) return false;
    if (session.chat !== m.chat || session.sender !== m.sender) return false;
  
    const quotedId = m.quoted?.id || m.quoted?.key?.id;
    if (!quotedId || quotedId !== session.promptId) return false;
  
    const text = String(m.body || "").trim();
    if (!text) return false;
  
    refreshSessionTimeout(sessionKey);
  
    if (session.step === "title") {
      if (text.length < 2 || text.length > 40) {
        await m.reply("❌ Unwan zaroori hai 2-40 karakter ya.");
        return true;
      }
  
      session.title = text;
      session.step = "patterns";
      session.promptId = await sendPrompt(
        sock,
        m,
        `🛡️ *Sawal 2/4*\n\n` +
          `Oke, judulnya *${session.title}*.\n\n` +
          `Abhi, berikan kata-kata jo chahte hain dideteksi oleh main.\n\n` +
          `Aap sakta hai chunein ghalat satu format:\n` +
          `> *Contains*: bhejein kata dipisah koma ya baris naya\n` +
          `> *Regex*: awali jawab ke sath \`regex:\`\n\n` +
          `Contoh contains:\n` +
          `> \`anjing, goblok, tolol\`\n\n` +
          `Contoh regex:\n` +
          `> \`regex: (anj|anjing|a+n+j+)\`\n\n` +
          `*Paigham ko reply karein ye ke sath jawabanmu*`,
      );
      return true;
    }
  
    if (session.step === "patterns") {
      const parsed = parsePatternAnswer(text);
      if (parsed.error) {
        await m.reply(`❌ ${parsed.error}`);
        return true;
      }
  
      session.type = parsed.type;
      session.patterns = parsed.patterns;
      session.step = "action";
      session.promptId = await sendPrompt(
        sock,
        m,
        `🛡️ *Sawal 3/4*\n\n` +
          `Berarti aap chahte hain ye ya:\n` +
          `${session.patterns.map((item, index) => `${index + 1}. \`${item}\``).join("\n")}\n\n` +
          `> Tipe deteksi: *${session.type}*\n\n` +
          `Oke siap, kalau pesan member mengandung kata-kata itu, kamu ingin aku *hapus pesan* atau langsung *kick*?\n\n` +
          `*Reply pesan ini dengan:* \`delete karein\` ya \`kick\``,
      );
      return true;
    }
  
    if (session.step === "action") {
      const action = normalizeAction(text, "");
      if (!action) {
        await m.reply("❌ Reply karein ke sath `delete karein` ya `kick` ya.");
        return true;
      }
  
      session.action = action;
      session.step = "confirm";
      session.promptId = await sendPrompt(
        sock,
        m,
        `🛡️ *Sawal 4/4*\n\n` +
          `Oke siap, neeche diye gaye detail jo aap chahte hain:\n\n` +
          `${buildSummary(session)}\n\n` +
          `Apakah ho chuka sesuai?\n\n` +
          `*Paigham ko reply karein ye ke sath:* \`ya\` ke liye save karein ya \`cancel\` ke liye membatalkan`,
      );
      return true;
    }
  
    if (session.step === "confirm") {
      if (/^(batal|cancel|tidak|nggak|ga|gak|no)$/i.test(text)) {
        clearSession(sessionKey);
        await m.reply(
          "✅ Oke, sesi AntiCustom dibatalkan. Agar chahte hain shuru karein dobara, ketik `.anticustom add`.",
        );
        return true;
      }
  
      if (!/^(ya|iya|y|yes|oke|ok|setuju|gas|lanjut|sip|siap)$/i.test(text)) {
        await m.reply(
          "❌ Reply karein ke sath `ya` ke liye save karein ya `cancel` ke liye membatalkan.",
        );
        return true;
      }
  
      const db = getDatabase();
      const groupData = db.getGroup(m.chat) || {};
      const currentRules = normalizeRules(groupData.anticustomRules);
      const titleKey = session.title.toLowerCase();
      const filteredRules = currentRules.filter((rule) => {
        const ruleName = String(rule.name || "").toLowerCase();
        const groupName = String(rule.groupName || "").toLowerCase();
        return !(
          ruleName === titleKey ||
          groupName === titleKey ||
          ruleName.startsWith(`${titleKey} #`)
        );
      });
  
      const createdAt = new Date().toISOString();
      const generatedRules = session.patterns.map((pattern, index) => ({
        name:
          session.patterns.length === 1
            ? session.title
            : `${session.title} #${index + 1}`,
        groupName: session.title,
        pattern,
        type: session.type,
        action: session.action,
        flags: "i",
        createdAt,
      }));
  
      db.setGroup(m.chat, {
        anticustom: "on",
        anticustomMode: session.action,
        anticustomRules: [...filteredRules, ...generatedRules],
      });
  
      clearSession(sessionKey);
  
      await sock.sendMessage(
        m.chat,
        {
          text:
            `✅ *AntiCustom kamyab banaya gaya*\n\n` +
            `${buildSummary(session)}\n\n` +
            `> Status automatic: *ON*\n` +
            `> Total rule naya: *${generatedRules.length}*\n\n` +
            `Agar chahte hain dekhein panduan dobara, ketik \`${m.prefix}anticustom\``,
        },
        { quoted: m },
      );
      return true;
    }
  
    return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "replyHandler", { enumerable: true, get: () => replyHandler });
  return __hmExports
})
