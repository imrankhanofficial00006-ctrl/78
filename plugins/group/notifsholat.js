// cr: Abdul MD
// group/notifsholat — satu file: metadata + kode feature (gabungan se engine3/plugins/group/notifsholat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifsholat",
  "command": [
    "notifsholat",
    "notifsolat"
  ],
  "category": "group",
  "desc": "Toggle notifikasi sholat ke liye Group ini",
  "usage": ".notifsholat on/off",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notifsholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifsholat.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'notifsholat',
      alias: ['notifsolat'],
      category: 'group',
      description: 'Toggle notifikasi sholat ke liye group ye',
      usage: '.notifsholat on/off',
      example: '.notifsholat on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  function handler(m, { sock, db }) {
      if (!m.isAdmin && !m.isOwner) {
          return m.reply(`❌ Sirf admin group jo sakta hai menggunakan feature ye`);
      }
  
      const args = m.args[0]?.toLowerCase();
      const group = db.getGroup(m.chat) || {};
      const globalDb = getDatabase();
      const kotaSetting = globalDb.setting('autoSholatKota') || { nama: 'KOTA JAKARTA' };
  
      if (!['on', 'off'].includes(args)) {
          const isGlobalActive = globalDb.setting('autoSholat') || false;
          const statusGlobal = isGlobalActive ? '✅ AKTIF' : '❌ NONAKTIF';
          const statusGrup = group.notifSholat !== false ? '✅ AKTIF' : '❌ NONAKTIF';
          
          return m.reply(
              `🕌 *PENGINGAT Waqt SHOLAT*\n\n` +
              `Status Global: *${statusGlobal}* (Se Owner)\n` +
              `Status Group: *${statusGrup}*\n` +
              `Lokasi: *${kotaSetting.nama}*\n\n` +
              `*Settings Group:*\n` +
              `• *${m.prefix}notifsholat on* — On karein notif di group ye\n` +
              `• *${m.prefix}notifsholat off* — Off karein notif di group ye\n\n` +
              `*CARA KERJA:*\n` +
              `1. Mengirimkan mp3 adzan & tasveer jadwal waqt dakhil hon waqt sholat\n` +
              `2. Mengikuti jadwal real-time se myquran.com\n` +
              `3. Agar Status Global Off, group nahi akan bheja gaya adzan meskipun Status Group On.\n` +
              `4. Agar group merasa terganggu, admin sakta hai mematikan sirf ke liye group ye.`
          );
      }
  
      if (args === 'on') {
          group.notifSholat = true;
          db.setGroup(m.chat, group);
          return m.reply(`✅ *ɴᴏᴛɪꜰ sʜᴏʟᴀᴛ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Group ye akan menerima pengingat waqt sholat\n> Lokasi: ${kotaSetting.nama}`);
      }
  
      if (args === 'off') {
          group.notifSholat = false;
          db.setGroup(m.chat, group);
          return m.reply(`❌ *ɴᴏᴛɪꜰ sʜᴏʟᴀᴛ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*`);
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
