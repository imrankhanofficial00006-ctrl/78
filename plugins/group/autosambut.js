// cr: Abdul MD
// owner/autosambut — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/autosambut.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autosambut",
  "command": [
    "autosambut",
    "sambutowner"
  ],
  "category": "group",
  "desc": "Mengatur Feature sambutan automatic saat owner muncul setelah purana idle",
  "usage": ".autosambut on/off/delay/add/del/list",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autosambut", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autosambut.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "autosambut",
    alias: ["sambutowner"],
    category: "group",
    description: "Mengatur feature sambutan automatic waqt owner muncul baad purana idle",
    usage: ".autosambut on/off/delay/add/del/list",
    example: ".autosambut on",
    isOwner: true,
    isGroup: true,
    cooldown: 3,
    isEnabled: true,
  };
  
  function parseTime(str) {
    const match = str.match(/^([\d.]+)([a-zA-Z]+)$/);
    if (!match) return null;
    const val = parseFloat(match[1]);
    const unit = match[2].toLowerCase();
  
    if (unit.startsWith('s')) return val * 1000;
    if (unit.startsWith('m')) return val * 60 * 1000;
    if (unit.startsWith('h')) return val * 60 * 60 * 1000;
    if (unit.startsWith('d')) return val * 24 * 60 * 60 * 1000;
    if (unit.startsWith('w')) return val * 7 * 24 * 60 * 60 * 1000;
    if (unit.startsWith('y')) return val * 365 * 24 * 60 * 60 * 1000;
    return null;
  }
  
  function formatTime(ms) {
    if (ms < 60000) return `${ms / 1000} detik`;
    if (ms < 3600000) return `${ms / 60000} menit`;
    if (ms < 86400000) return `${ms / 3600000} jam`;
    if (ms < 604800000) return `${ms / 86400000} hari`;
    return `${ms / 86400000} hari`;
  }
  
  async function handler(m, { sock, db }) {
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const isGlobal = args.includes("--global");
  
    const database = getDatabase();
    let groupData = database.getGroup(m.chat) || {};
    if (!groupData.autoSambut) {
      groupData.autoSambut = {
        enabled: false,
        delayMs: 2 * 60 * 60 * 1000,
        pesanList: ["Halo {user}! Selamat datang kembali 🙇‍♂️"],
        lastChats: {}
      };
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
    }
    if (groupData.autoSambut.pesan !== undefined) {
      if (!groupData.autoSambut.pesanList) {
        groupData.autoSambut.pesanList = [groupData.autoSambut.pesan];
      }
      delete groupData.autoSambut.pesan;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
    }
    // Fallback
    if (!Array.isArray(groupData.autoSambut.pesanList) || groupData.autoSambut.pesanList.length === 0) {
      groupData.autoSambut.pesanList = ["Halo {user}! Selamat datang kembali 🙇‍♂️"];
    }
  
    if (!action) {
      const status = groupData.autoSambut.enabled ? "Aktif ✅" : "Nonaktif ❌";
      const delayMs = groupData.autoSambut.delayMs || 7200000;
      const totalPesan = groupData.autoSambut.pesanList.length;
  
      return m.reply(
        `⚠️ *SISTEM AUTO SAMBUT*\n\n` +
        `Sistem automatic menyambut owner di group secara acak jab owner muncul baad purana idle.\n` +
        `Status: *${status}*\n` +
        `Limit Waqt Idle: *${formatTime(delayMs)}*\n` +
        `Jumlah Paigham Acak: *${totalPesan} Sapaan*\n\n` +
        `*PENGGUNAAN Bunyadi:*\n` +
        `• *${m.prefix}autosambut on/off* — Menghidupkan/mematikan feature di group ye\n` +
        `• *${m.prefix}autosambut delay <waqt>* — Mengubah limit waqt idle\n\n` +
        `*Settings Paigham ACAK (LIST):*\n` +
        `• *${m.prefix}autosambut list* — Melihat sab sapaan jo telah didaftarkan\n` +
        `• *${m.prefix}autosambut add <text>* — Add kar raha text sambutan naya ke list\n` +
        `• *${m.prefix}autosambut del <number>* — Delete kar raha paigham par number urutan tertentu\n\n` +
        `*PENJELASAN Sirf:*\n` +
        `1. Istemal karein format waqt: *s* (second), *m* (minute), *h* (ghanta), *d* (din). Misaal: *${m.prefix}autosambut delay 30m*\n` +
        `2. Istemal karein *{name}* ke liye menyebut pushname owner, aur *{user}* ke liye me-mention owner.\n` +
        `3. Agar aap menambahkan atribut *--global* di akhir har command, maka settings di group *ye* akan langsung dicopy ke Sab group jo bot singgahi!`
      );
    }
  
    if (action === "on" || action === "off") {
      const isEnable = action === "on";
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: isEnable,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`${isEnable ? '✅' : '❌'} *Feature Auto Sambut Global ${isEnable ? 'Diaktifkan' : 'Dinonaktifkan'}!*\n\nSemua group (${count}) abhi menggunakan sistem sapaan jo sama ke sath group ye.`);
      }
  
      groupData.autoSambut.enabled = isEnable;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
      return m.reply(isEnable ? `✅ *Feature Auto Sambut Diaktifkan!*` : `❌ *Feature Auto Sambut Dinonaktifkan.*`);
    }
  
    if (action === "delay") {
      const timeInput = args[1];
      if (!timeInput) return m.reply(`Tolong berikan waqt! Misaal: \`${m.prefix}autosambut delay 2h\``);
  
      const parsedMs = parseTime(timeInput);
      if (!parsedMs) {
        return m.reply(`Format waqt nahi dikenali. Istemal karein number aur akhiran s, m, h, d, w, y. Misaal: \`2h\` (2 ghanta), \`30m\` (30 minute).`);
      }
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: parsedMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`⏱️ *Delay Auto Sambut Global Tabdeel kiya gaya ke ${formatTime(parsedMs)} untuk ${count} group!*`);
      }
  
      groupData.autoSambut.delayMs = parsedMs;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
      return m.reply(`⏱️ *Delay Auto Sambut Tabdeel kiya gaya!*\n\nSekarang bot akan menyambutmu baad aap nahi mengetik apa-apa di group ye selama *${formatTime(parsedMs)}* berturut-turut.`);
    }
  
    if (action === "list") {
      let listText = `📜 *List Paigham AUTO SAMBUT*\n\nTotal maujood hai *${groupData.autoSambut.pesanList.length}* sapaan acak jo terdaftar di group ye:\n\n`;
      groupData.autoSambut.pesanList.forEach((text, index) => {
        listText += `*${index + 1}.* ${text}\n\n`;
      });
      listText += `_Gunakan \`${m.prefix}autosambut del <number>\` ke liye delete kar raha ghalat satu._`;
      return m.reply(listText);
    }
  
    if (action === "add") {
      const newMsg = args.slice(1).filter(v => v !== '--global').join(" ").trim();
      if (!newMsg) {
        return m.reply(`Tolong daalein text sambutannya.\nMisaal: \`${m.prefix}autosambut add Halo bosku {user}!\``);
      }
  
      groupData.autoSambut.pesanList.push(newMsg);
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`💬 *Paigham Naya Shamil kiya gaya ke List Global (${count} group)!*\n\nPesan terdaftar:\n"${newMsg}"`);
      }
  
      return m.reply(`💬 *Paigham Naya Kamyab Shamil kiya gaya!*\nKini maujood hai ${groupData.autoSambut.pesanList.length} sapaan acak di mein list.`);
    }
  
    if (action === "del") {
      const indexInput = parseInt(args[1]);
      if (isNaN(indexInput) || indexInput < 1 || indexInput > groupData.autoSambut.pesanList.length) {
        return m.reply(`Tolong daalein number urutan paigham jo valid.\nLihat list number ke sath \`${m.prefix}autosambut list\`.`);
      }
      if (groupData.autoSambut.pesanList.length <= 1) {
        return m.reply(`Nakaam delete kiya gaya! Zaroori hai maujood hai minimal 1 paigham di mein list sapaan group ye.`);
      }
  
      const removedMsg = groupData.autoSambut.pesanList.splice(indexInput - 1, 1)[0];
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`🗑️ *Paigham Kamyab Delete kiya gaya Secara Global (${count} group)!*\n\nTerhapus:\n"${removedMsg}"`);
      }
  
      return m.reply(`🗑️ *Paigham Kamyab Delete kiya gaya!*\n\nTerhapus:\n"${removedMsg}"\nSisa list sapaan: ${groupData.autoSambut.pesanList.length}`);
    }
  
    if (action === "pesan") {
      return m.reply(`⚠️ Command \`paigham\` telah usang aur digantikan oleh sistem acak.\nSilakan istemal karein \`${m.prefix}autosambut add <text>\` ke liye menambahkan sapaan, ya \`${m.prefix}autosambut list\` ke liye melihat list sapaan.`);
    }
  
    return m.reply(`Command ghalat hai. Koshish karein ketik \`${m.prefix}autosambut\` baghair embel-embel ke liye melihat buku panduannya.`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
