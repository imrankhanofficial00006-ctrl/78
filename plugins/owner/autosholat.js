// cr: Abdul MD
// owner/autosholat — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/autosholat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autosholat",
  "command": [
    "autosholat",
    "autoadzan"
  ],
  "category": "owner",
  "desc": "Toggle pengingat waktu sholat automatic ke sath audio adzan aur band karein Group",
  "usage": ".autosholat on/off/status/kota <nama>",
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
module.exports = __hm.plugin("owner/autosholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autosholat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getTodaySchedule, extractPrayerTimes, searchKota } = require("../../lib/ext/src/lib/haimiya-sholat-api.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "autosholat",
    alias: ["sholat", "autoadzan"],
    category: "owner",
    description: "Toggle pengingat waqt sholat automatic ke sath audio adzan aur band karein group",
    usage: ".autosholat on/off/status/kota <naam>",
    example: ".autosholat on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const AUDIO_ADZAN = "https://media.vocaroo.com/mp3/1ofLT2YUJAjQ";
  
  async function handler(m, { sock, db }) {
    const args = m.args[0]?.toLowerCase();
    const database = getDatabase();
    
    if (!args || args === "status") {
      const status = database.setting("autoSholat") ? "Aktif ✅" : "Nonaktif ❌";
      const closeGroup = database.setting("autoSholatCloseGroup") ? "Ya ✅" : "Tidak ❌";
      const duration = database.setting("autoSholatDuration") || 5;
      const kotaSetting = database.setting("autoSholatKota") || { id: "1301", nama: "KOTA JAKARTA" };
      
      let jadwalText = "";
      try {
        const jadwalData = await getTodaySchedule(kotaSetting.id);
        const times = extractPrayerTimes(jadwalData);
        for (const [nama, waktu] of Object.entries(times)) {
          jadwalText += `- **${nama.charAt(0).toUpperCase() + nama.slice(1)}**: ${waktu}\n`;
        }
      } catch {
        jadwalText = "- Gagal memuat jadwal dari MyQuran\n";
      }
  
      return m.reply(
        `🕌 **Auto Sholat - Sistem Pengingat Waqt Beribadah**\n\n` +
        `Sistem waqt ye telah diatur ke liye membantu aap aur para member group mengingat waqt beribadah khud-ba-khud. Neeche diye gaye hai settings jo ho raha berjalan:\n\n` +
        `- **Status Pengingat**: ${status}\n` +
        `- **Penutupan Group Automatic**: ${closeGroup}\n` +
        `- **Durasi Penutupan**: ${duration} minute\n` +
        `- **Lokasi Pengingat Waqt Ye**: ${kotaSetting.nama}\n\n` +
        `**Jadwal Sholat Din Ye:**\n` +
        jadwalText + `\n` +
        `**Panduan Settings Feature:**\n` +
        `- Ketik \`${m.prefix}autosholat on\` ke liye mengaktifkan sistem pengingat.\n` +
        `- Ketik \`${m.prefix}autosholat off\` ke liye mematikan sistem pengingat.\n` +
        `- Ketik \`${m.prefix}autosholat close on\` ya \`off\` ke liye menyalakan/mematikan feature band karein group automatic.\n` +
        `- Ketik \`${m.prefix}autosholat duration <number>\` ke liye menentukan berapa purana group akan ditutup (mein minute).\n` +
        `- Ketik \`${m.prefix}autosholat kota <naam daerah>\` ke liye menyinkronkan waqt sholat ke sath daerah jo aap chunein.\n\n` +
        `_Semua jadwal diambil secara presisi aur langsung se pusat data MyQuran API._`
      );
    }
  
    if (args === "on") {
      database.setting("autoSholat", true);
      await m.react("✅");
      const kota = database.setting("autoSholatKota") || { nama: "KOTA JAKARTA" };
      return m.reply(
        `✅ **Sistem Pengingat Sholat Kamyab Diaktifkan!**\n\n` +
        `Shuru karein abhi, main akan mengirimkan paigham pemberitahuan beserta rekaman audio adzan tepat waqt waqt sholat tiba. Tamam maloomat disesuaikan ke sath zona waqt di **${kota.nama}** ya!`
      );
    }
  
    if (args === "off") {
      database.setting("autoSholat", false);
      await m.react("❌");
      return m.reply(
        `❌ **Sistem Pengingat Sholat Dinonaktifkan.**\n\n` +
        `Baiklah, main nahi akan dobara menyiarkan jadwal sholat aur memutarkan audio adzan khud-ba-khud ke group-group.`
      );
    }
  
    if (args === "close") {
      const subArg = m.args[1]?.toLowerCase();
      if (subArg === "on") {
        database.setting("autoSholatCloseGroup", true);
        await m.react("🔒");
        return m.reply(
          `🔒 **Feature Band karein Group Automatic Diaktifkan!**\n\n` +
          `Waqt waqt sholat tiba, main akan khud-ba-khud menutup akses obrolan group agar semuanya sakta hai fokus beribadah terlebih dahulu. Keren, kan?`
        );
      }
      if (subArg === "off") {
        database.setting("autoSholatCloseGroup", false);
        await m.react("🔓");
        return m.reply(
          `🔓 **Feature Band karein Group Automatic Dimatikan.**\n\n` +
          `Abhi group nahi akan ditutup waqt azan berkumandang, sehingga obrolan sakta hai terus berjalan baghair hambatan.`
        );
      }
      return m.reply(`Oh, maaf. Formatnya sedikit keliru. Meherbani kar ke istemal karein \`${m.prefix}autosholat close on\` ya \`${m.prefix}autosholat close off\`.`);
    }
  
    if (args === "duration") {
      const duration = parseInt(m.args[1]);
      if (isNaN(duration) || duration < 1 || duration > 60) {
        return m.reply(`Tolong daalein number antara 1 sampai 60 ke liye durasi penutupan group (mein minute).`);
      }
      database.setting("autoSholatDuration", duration);
      await m.react("⏱️");
      return m.reply(
        `⏱️ **Durasi Penutupan Group Telah Diperbarui!**\n\n` +
        `Nantinya, akses obrolan di group akan dikunci selama **${duration} minute** berturut-turut par har jadwal sholat pehle kubuka wapis khud-ba-khud.`
      );
    }
  
    if (args === "kota") {
      const kotaName = m.args.slice(1).join(" ").trim();
      if (!kotaName) {
        return m.reply(`Tolong sebutkan naam kotanya bhi! Misalnya, \`${m.prefix}autosholat kota Surabaya\`.`);
      }
      await m.react("🔍");
      try {
        const result = await searchKota(kotaName);
        if (!result) {
          return m.reply(`Aduh, main ho chuka talash kar raha di database MyQuran tapi naam daerah **${kotaName}** nahi sakta hai kutemukan. Koshish karein naam kota jo lain?`);
        }
        database.setting("autoSholatKota", {
          id: result.id,
          nama: result.lokasi,
        });
        await m.react("📍");
        return m.reply(
          `📍 **Lokasi Pengingat Kamyab Diperbarui!**\n\n` +
          `Tamam jadwal sholat abhi telah dikalibrasi ulang ke liye menyesuaikan ke sath wilayah **${result.lokasi}**.`
        );
      } catch (e) {
        await m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  
    return m.reply(`Command jo aap daalein kurang tepat. Aap sakta hai menggunakan parameter seperti \`on\`, \`off\`, \`status\`, \`close\`, \`duration\`, ya \`kota\`.`);
  }
  
  async function runAutoSholat(sock) {
    const db = getDatabase();
    if (!db.setting("autoSholat")) return;
    
    const kotaSetting = db.setting("autoSholatKota") || {
      id: "1301",
      nama: "KOTA JAKARTA",
    };
    
    let times;
    try {
      const jadwalData = await getTodaySchedule(kotaSetting.id);
      times = extractPrayerTimes(jadwalData);
    } catch {
      return;
    }
    
    const JADWAL = {
      subuh: times.subuh,
      dzuhur: times.dzuhur,
      ashar: times.ashar,
      maghrib: times.maghrib,
      isya: times.isya,
    };
    
    const timeNow = timeHelper.getCurrentTimeString();
    if (!global.autoSholatLock) global.autoSholatLock = {};
    
    for (const [sholat, waktu] of Object.entries(JADWAL)) {
      if (waktu === "-") continue;
      
      if (timeNow === waktu && !global.autoSholatLock[sholat]) {
        global.autoSholatLock[sholat] = true;
        try {
          global.isFetchingGroups = true;
          const groupsObj = await sock.groupFetchAllParticipating();
          global.isFetchingGroups = false;
          
          const groupList = Object.keys(groupsObj);
          const closeGroup = db.setting("autoSholatCloseGroup") || false;
          const duration = db.setting("autoSholatDuration") || 5;
  
          for (const jid of groupList) {
            const groupData = db.data?.groups?.[jid] || {};
            if (groupData.notifSholat === false) continue;
            
            try {
              const caption =
                `🕌 **Pemberitahuan Waqt Sholat ${sholat.toUpperCase()}** 🕌\n\n` +
                `Ho chuka saatnya mengistirahatkan sejenak urusan duniamu! Waqt ke liye menunaikan ibadah sholat **${sholat}** telah tiba ke liye wilayah **${kotaSetting.nama}** aur sekitarnya (tepatnya par pukul **${waktu} WIB**).\n\n` +
                `Mari segarkan pikiran, ambil air wudhu, aur hampiri panggilan suci-Nya. Selamat menunaikan ibadah sholat! 🤲\n\n` +
                (closeGroup ? `_Sebagai bentuk penghormatan, sistem akan menutup obrolan group ye ke liye sementara waqt (selama ${duration} minute)._` : "");
              
              const msgTeks = await sock.sendMessage(jid, {
                text: caption,
              });
  
              await sock.sendMessage(jid, {
                audio: { url: AUDIO_ADZAN },
                mimetype: "audio/mpeg",
                ptt: false,
              }, { quoted: msgTeks });
  
              if (closeGroup) {
                await sock.groupSettingUpdate(jid, "announcement");
              }
              await new Promise((res) => setTimeout(res, 500));
            } catch (e) {
              console.log(`Bhejne mein nakami hui paigham sholat ke group ${jid}:`, e.message);
            }
          }
          
          if (closeGroup) {
            setTimeout(async () => {
              for (const jid of groupList) {
                try {
                  await sock.groupSettingUpdate(jid, "not_announcement");
                  await sock.sendMessage(jid, {
                    text: `✅ **Waqt Penutupan Telah Berakhir**\n\nSesi ibadah sholat **${sholat}** telah usai. Obrolan group abhi ho chuka kubuka wapis khud-ba-khud. Selamat melanjutkan aktivitas wapis!`,
                  });
                  await new Promise((res) => setTimeout(res, 600));
                } catch (e) {
                  console.log(`Nakaam membuka obrolan group ${jid}:`, e.message);
                }
              }
              console.log(`Khatam mereset pembukaan tamam group.`);
            }, duration * 60 * 1000);
          }
          
          console.log(`Penyiaran adzan ${sholat} kamyab dilakukan ke ${groupList.length} group secara paralel.`);
        } catch (error) {
          global.isFetchingGroups = false;
          console.error("Terdapat error par eksekutor:", error.message);
        }
        
        setTimeout(() => {
          delete global.autoSholatLock[sholat];
        }, 2 * 60 * 1000);
      }
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoSholat", { enumerable: true, get: () => runAutoSholat });
  Object.defineProperty(__hmExports, "AUDIO_ADZAN", { enumerable: true, get: () => AUDIO_ADZAN });
  return __hmExports
})
