// cr: Abdul MD
// group/groupautomation — satu file: metadata + kode feature (gabungan se engine3/plugins/group/groupautomation.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antiunadmin",
  "command": [
    "antiunadmin",
    "antidemote",
    "antikick",
    "autoinfogc",
    "antiadmin"
  ],
  "category": "group",
  "desc": "Settings perlindungan admin, AntiKick, info Group, aur sambutan anggota",
  "usage": ".antiunadmin on/off | .antikick on/off | .autoinfogc on/off | .autosambut on/off | .antiadmin on/off | .antiadmin izin @taguser",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/groupautomation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/groupautomation.js'
  const __hmExports = {};
  const { resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  
  const pluginConfig = {
    name: "antiunadmin",
    alias: ["antidemote", "antikick", "autoinfogc", "antiadmin"],
    category: "group",
    description: "Settings perlindungan admin, AntiKick, info group, aur sambutan member",
    usage: ".antiunadmin on/off | .antikick on/off | .autoinfogc on/off | .autosambut on/off | .antiadmin on/off | .antiadmin izin @taguser",
    example: ".antikick on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: false,
    isBotAdmin: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const FEATURE_MAP = {
    antiunadmin: { field: "antiunadmin", label: "Anti Unadmin / Anti Demote", detail: "Memulihkan admin yang diturunkan tanpa izin, lalu mencoba menurunkan pelaku." },
    antidemote: { field: "antiunadmin", label: "Anti Unadmin / Anti Demote", detail: "Memulihkan admin yang diturunkan tanpa izin, lalu mencoba menurunkan pelaku." },
    antikick: { field: "antikick", label: "AntiKick", detail: "Mencoba menambahkan kembali anggota yang dikeluarkan dan mengirim laporan pribadi kepada owner." },
    autoinfogc: { field: "autoinfogc", label: "AutoInfoGC", detail: "Mengumumkan perubahan admin, anggota keluar, dan perubahan informasi/pengaturan grup di grup." },
    antiadmin: { field: "antiadmin", label: "AntiAdmin", detail: "Membatalkan promosi admin yang tidak diizinkan, lalu mencoba menurunkan target dan pelakunya." },
  };
  
  function statusText(value) {
    return value === true ? "🟢 AKTIF" : "🔴 NONAKTIF";
  }
  
  function normalizeJid(value, participants = []) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    return resolveAnyLidToJid(raw, participants) || raw;
  }
  
  function getTargets(m) {
    const targets = [];
    if (Array.isArray(m.mentionedJid)) targets.push(...m.mentionedJid);
    if (m.quoted?.sender) targets.push(m.quoted.sender);
    return [...new Set(targets.filter(Boolean))];
  }
  
  async function handler(m, { db, config }) {
    const command = String(m.command || "antiunadmin").toLowerCase();
    const feature = FEATURE_MAP[command] || FEATURE_MAP.antiunadmin;
    const args = Array.isArray(m.args) ? m.args.map((arg) => String(arg).toLowerCase()) : [];
    const group = db.getGroup(m.chat) || {};
  
    if (command === "antiadmin" && args[0] === "izin") {
      const normalizedSender = normalizeJid(m.sender, m.groupMetadata?.participants || []);
      let isBotOwner = m.isOwner === true;
      try { isBotOwner = isBotOwner || Boolean(config?.isOwner?.(normalizedSender)); } catch {}
      if (!isBotOwner) {
        return m.reply("⛔ Command `.antiadmin izin` sirf sakta hai istemal hota hai oleh owner bot.");
      }
      const rawTarget = getTargets(m)[0];
      if (!rawTarget) {
        return m.reply(`Istemal ka tareeqa: \`${m.prefix}antiadmin izin @taguser\`\nMention admin jo aap izinkan ke liye menambahkan administrator group.`);
      }
      const target = normalizeJid(rawTarget, m.groupMetadata?.participants || []);
      const participants = Array.isArray(m.groupMetadata?.participants) ? m.groupMetadata.participants : [];
      const isMember = participants.some((participant) => {
        const raw = participant?.id || participant?.jid || participant?.phoneNumber || "";
        return normalizeJid(raw, participants) === target;
      });
      if (!isMember) {
        return m.reply("❌ Target zaroori hai menjadi member group ye terlebih dahulu.");
      }
  
      const allowed = Array.isArray(group.antiadminAllowed) ? group.antiadminAllowed : [];
      const alreadyAllowed = allowed.some((jid) => normalizeJid(jid, participants) === target);
      if (!alreadyAllowed) {
        db.setGroup(m.chat, { antiadminAllowed: [...allowed, target] });
        if (typeof db.save === "function") await db.save();
      }
      return m.reply(
        `${alreadyAllowed ? "ℹ️" : "✅"} ${alreadyAllowed ? "Izin sudah terdaftar untuk" : "Izin AntiAdmin diberikan kepada"} @${target.split("@")[0].split(":")[0]}.\n\nSaat AntiAdmin on, promosi jo dilakukan target ye nahi akan dibatalkan oleh AntiAdmin.`,
        { mentions: [target] },
      );
    }
  
    if (!m.isAdmin && !m.isOwner) {
      return m.reply("⛔ Sirf admin group ya owner bot jo sakta hai mengubah settings perlindungan group.");
    }
  
    const requested = args[0];
    if (!["on", "off"].includes(requested)) {
      const current = group[feature.field] === true;
      const extra = command === "antiadmin"
        ? `\n\nIzin sirf: ${Array.isArray(group.antiadminAllowed) ? group.antiadminAllowed.length : 0} akun.`
        : "";
      return m.reply(
        `🛡️ *${feature.label.toUpperCase()}*\n\nStatus: ${statusText(current)}\n${feature.detail}${extra}\n\nPenggunaan: \`${m.prefix}${command} on\` ya \`${m.prefix}${command} off\``,
      );
    }
  
    const enabled = requested === "on";
    db.setGroup(m.chat, { [feature.field]: enabled });
    if (typeof db.save === "function") await db.save();
  
    const note = enabled
      ? "\n\nPastikan bot menjadi admin grup dan memiliki kewenangan yang memadai agar tindakan otomatis dapat dijalankan."
      : "";
    return m.reply(
      `${enabled ? "✅" : "🔕"} *${feature.label.toUpperCase()} ${enabled ? "DIAKTIFKAN" : "DINONAKTIFKAN"}*\n\n${enabled ? feature.detail : "Fitur dinonaktifkan dan tidak akan melakukan tindakan otomatis."}${note}`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
