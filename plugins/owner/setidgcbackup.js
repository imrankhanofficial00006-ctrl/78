// cr: Abdul MD
// owner/setidgcbackup — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/setidgcbackup.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "setidgcbackup",
  "command": [
    "setidgcbackup",
    "setidgc",
    "setgcbackup"
  ],
  "category": "owner",
  "desc": "Set ID Group tujuan .backup (config.idgc) langsung se WhatsApp",
  "usage": ".setidgcbackup [id_grup] | .setidgcbackup info | .setidgcbackup del",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setidgcbackup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setidgcbackup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "setidgcbackup",
    alias: ["setidgc", "setgcbackup"],
    category: "owner",
    description: "Set ID group tujuan .backup (config.idgc) langsung se WhatsApp",
    usage: ".setidgcbackup [id_grup] | .setidgcbackup info | .setidgcbackup del",
    example: ".setidgcbackup | .setidgcbackup 120363123456789012@g.us | .setidgcbackup info",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function normalizeGcJid(raw) {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return "";
    if (cleaned.includes("@")) return cleaned;
    const digits = cleaned.replace(/[^0-9-]/g, "");
    if (!digits) return "";
    return `${digits}@g.us`;
  }
  
  function writeIdgcToFile(newValue) {
    const configPath = path.join(process.cwd(), "config.js");
    const content = fs.readFileSync(configPath, "utf8");
  
    const idgcRegex = /idgc:\s*["'][^"']*["']/;
    if (!idgcRegex.test(content)) {
      throw new Error(
        "Field `idgc` tidak ditemukan di config.js. Tambahkan dulu manual: idgc: \"\","
      );
    }
  
    const updated = content.replace(idgcRegex, `idgc: "${newValue}"`);
    fs.writeFileSync(configPath, updated, "utf8");
  }
  
  async function handler(m, { config }) {
    const arg = (m.args?.[0] || "").trim();
    const sub = arg.toLowerCase();
  
    if (sub === "info" || sub === "check" || sub === "cek") {
      const current = config.idgc || "";
      return m.reply(
        `📡 *SET ID GC BACKUP*\n\n` +
        `┃ Status : ${current ? "✅ Aktif" : "❌ Belum di-set"}\n` +
        `┃ ID     : \`${current || "-"}\`\n\n` +
        `> Ketik \`${m.prefix}setidgcbackup\` di mein group banayein jadiin group wo tujuan backup.`
      );
    }
  
    if (sub === "del" || sub === "reset" || sub === "hapus") {
      try {
        writeIdgcToFile("");
        config.idgc = "";
        return m.reply(
          `✅ \`idgc\` kamyab dikosongkan.\n> \`${m.prefix}backup\` bakal fallback bhejein ke chat biasa dobara.`
        );
      } catch (err) {
        console.error("[setidgcbackup]", err);
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  
    let target = arg;
    if (!target) {
      if (!m.isGroup) {
        return m.reply(
          `📡 *SET ID GC BACKUP*\n\n` +
          `> Jalankan command ye di Mein group jo chahte hain dijadiin tujuan backup, ya kasih ID group manual.\n\n` +
          `*Format:*\n` +
          `\`${m.prefix}setidgcbackup\` (istemal hota hai di mein group)\n` +
          `\`${m.prefix}setidgcbackup 120363123456789012@g.us\`\n\n` +
          `*Lainnya:*\n` +
          `\`${m.prefix}setidgcbackup info\`\n` +
          `\`${m.prefix}setidgcbackup del\``
        );
      }
      target = m.chat;
    }
  
    const gcJid = normalizeGcJid(target);
    if (!gcJid.endsWith("@g.us")) {
      return m.reply(
        `❌ ID jo dikasih nahi hai ID group jo valid.\n> Misaal: \`120363123456789012@g.us\``
      );
    }
  
    try {
      writeIdgcToFile(gcJid);
      config.idgc = gcJid;
  
      m.reply(
        `✅ *idgc kamyab di-set!*\n\n` +
        `┃ ID group : \`${gcJid}\`\n\n` +
        `> Abhi \`${m.prefix}backup\` bakal langsung ngirim ke group ye.`
      );
    } catch (err) {
      console.error("[setidgcbackup]", err);
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
