// cr: Abdul MD
// stalker/stalkml — satu file: metadata + kode feature (gabungan se engine3/plugins/stalker/stalkml.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "stalkml",
  "command": ["nickml"],
  "category": "stalker",
  "desc": "Mengetahui Name/nickname akun Mobile Legends berdasarkan ID aur Server.",
  "usage": ".stalkml <id> | <server>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalkml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalkml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
      name: 'stalkml',
      alias: ['mlstalk', 'ceknickml', 'nickml'],
      category: 'stalker',
      description: 'Mengetahui naam/nickname akun Mobile Legends berdasarkan ID aur Server.',
      usage: '.stalkml <id> | <server>',
      example: '.stalkml 1264042367 | 15139',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  const REGION_MAP = {
    "1":"Indonesia","2":"Indonesia","3":"Indonesia","4":"Indonesia",
    "5":"Indonesia","6":"Indonesia","7":"Indonesia","8":"Indonesia","9":"Indonesia",
    "10":"Malaysia / SG / BN","11":"Philippines","12":"Thailand",
    "13":"Vietnam","14":"Cambodia","15":"Myanmar","16":"Laos",
    "17":"Timor-Leste","19":"Middle East","20":"North America",
    "21":"Europe","22":"South America",
  };
  
  function getRegion(sid) {
    const s = String(sid);
    return REGION_MAP[s.slice(0, 2)] ?? REGION_MAP[s.slice(0, 1)] ?? "Unknown";
  }
  
  async function handler(m, { text }) {
      if (!text) {
          return m.reply(
              `🎮 *STALKER MOBILE LEGENDS* 🎮\n\n` +
              `Feature ye akan membantumu ke liye melacak aur mengetahui *nickname* ya naam se akun Mobile Legends seseorang sirf ke sath menggunakan *ID* aur *Server* nya saja!\n\n` +
              `*CARA PENGGUNAAN:*\n` +
              `- Ketik \`${m.prefix}stalkml <ID> | <Server>\`\n` +
              `- Misaal: \`${m.prefix}stalkml 1264042367 | 15139\`\n\n` +
              `_Pemisahan ID aur Server bhi sakta hai menggunakan spasi ya format tanda kurung seperti 1264042367(15139)._`
          );
      }
  
      try {
          await m.react('🕕');
  
          let userId = "";
          let serverId = "";
  
          if (text.includes('|')) {
              const parts = text.split('|').map(v => v.trim());
              userId = parts[0];
              serverId = parts[1];
          } else if (text.includes('(') && text.includes(')')) {
              const match = text.match(/(\d+)\s*\(\s*(\d+)\s*\)/);
              if (match) {
                  userId = match[1];
                  serverId = match[2];
              } else {
                  const pureNumbers = text.replace(/[^\d]/g, '');
                  if (pureNumbers.length > 4) {
                      serverId = pureNumbers.slice(-4);
                      userId = pureNumbers.slice(0, -4);
                  }
              }
          } else {
              const parts = text.split(/\s+/).filter(v => v.trim().length > 0);
              if (parts.length >= 2) {
                  userId = parts[0];
                  serverId = parts[1];
              } else {
                  const pureNumbers = text.replace(/[^\d]/g, '');
                  if (pureNumbers.length > 4) {
                      serverId = pureNumbers.slice(-4);
                      userId = pureNumbers.slice(0, -4);
                  } else {
                      userId = pureNumbers;
                  }
              }
          }
  
          if (!userId || !serverId) {
              await m.react('❌');
              return m.reply(`❌ *FORMAT Ghalat*\n\nPastikan aap memasukkan ID aur Server jo lengkap.\nMisaal: \`${m.prefix}stalkml 1264042367 | 15139\``);
          }
  
          const res = await fetch(`https://api.isan.eu.org/nickname/ml?id=${userId}&server=${serverId}`, { 
              headers: { "User-Agent": "StalkML/1.0", "Accept": "application/json" },
              timeout: 10000
          });
  
          const json = await res.json();
  
          if (json.success) {
              const region = getRegion(serverId);
              
              let caption = `🎮 *MOBILE LEGENDS STALKER* 🎮\n\n`;
              caption += `Talash kamyab! Neeche diye gaye hai detail akun jo aap lacak:\n\n`;
              caption += `👤 *Nickname:* ${json.name}\n`;
              caption += `🆔 *User ID:* ${userId}\n`;
              caption += `🌐 *Server ID:* ${serverId}\n`;
              caption += `🗺️ *Region:* ${region}\n`;
  
              await m.reply(caption);
              await m.react('✅');
          } else {
              await m.react('❌');
              return m.reply(`❌ *AKUN Nahi Mila*\n\nMaaf, sistem nahi sakta hai menemukan akun ke sath ID *${userId}* aur Server *${serverId}*. Pastikan ID aur Server ho chuka diketik ke sath sahi.`);
          }
      } catch (e) { globalThis.__haimiyaCatch?.(e);
          console.error(e);
          await m.react('❌');
          m.reply(`❌ *Nakaam MELACAK AKUN*\n\nMaaf, sistem ho raha mengalami gangguan waqt memanggil API ke liye melacak akun tersebut. Meherbani kar ke koshish karein beberapa waqt dobara.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
