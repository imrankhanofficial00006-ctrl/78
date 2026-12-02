// cr: Abdul MD
// owner/stopschedule — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/stopschedule.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "stopschedule",
  "command": [
    "stopschedule",
    "stopscheduler",
    "schedstop",
    "pauseschedule"
  ],
  "category": "owner",
  "desc": "Menghentikan scheduler tertentu ya tamam",
  "usage": ".stopschedule <nama|all>",
  "owner": true,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/stopschedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopschedule.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { stopSchedulerByName, getFullSchedulerStatus } = require("../../lib/ext/src/lib/haimiya-scheduler.js");
  const { stopSholatScheduler } = require("../../lib/ext/src/lib/haimiya-sholat-scheduler.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'stopschedule',
      alias: ['stopscheduler', 'schedstop', 'pauseschedule'],
      category: 'owner',
      description: 'Menghentikan scheduler tertentu ya sab',
      usage: '.stopschedule <naam|all>',
      example: '.stopschedule sholat',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, { sock, args }) {
      try {
          const target = args[0]?.toLowerCase();
          
          if (!target) {
              const helpText = `🛑 *sᴛᴏᴘ sᴄʜᴇᴅᴜʟᴇʀ*
  
  *Istemal:*
  \`.stopschedule <naam>\`
  
  *Available schedulers:*
  • \`limitreset\` - Daily Limit Reset
  • \`groupschedule\` - Group Schedule
  • \`sewa\` - Sewa Checker
  • \`paighamat\` - Scheduled Paighamat
  • \`sholat\` - Sholat Scheduler
  • \`all\` - Sab scheduler
  
  *Misaal:*
  \`.stopschedule sholat\`
  \`.stopschedule all\``;
              
              await m.reply(helpText);
              return;
          }
          
          if (target === 'sholat') {
              const db = getDatabase();
              const wasEnabled = db.setting('autoSholat');
              
              if (!wasEnabled) {
                  await m.reply(`ℹ️ Sholat Scheduler ho chuka mein keadaan off`);
                  return;
              }
              
              stopSholatScheduler();
              db.setting('autoSholat', false);
              
              await m.reply(`🛑 *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪʜᴇɴᴛɪᴋᴀɴ*
  
  > Scheduler: *Sholat Scheduler*
  > Status: ❌ Dihentikan
  
  _Gunakan \`.startschedule sholat\` ke liye mengaktifkan kembali_`);
              return;
          }
          
          if (target === 'all') {
              stopSholatScheduler();
              const db = getDatabase();
              db.setting('autoSholat', false);
          }
          
          const result = stopSchedulerByName(target);
          
          if (result.stopped) {
              await m.reply(`🛑 *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪʜᴇɴᴛɪᴋᴀɴ*
  
  > Scheduler: *${result.name}*
  > Status: ❌ Dihentikan
  
  _Gunakan \`.startschedule ${target}\` ke liye mengaktifkan kembali_`);
          } else {
              await m.reply(`❌ Scheduler nahi mila ya ho chuka off
  
  Istemal karein \`.stopschedule\` ke liye melihat list scheduler`);
          }
      } catch (error) {
          console.error('[StopSchedule Error]', error);
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
