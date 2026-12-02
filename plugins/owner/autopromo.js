// cr: Abdul MD
// owner/autopromo — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/autopromo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "iklan",
  "command": [
    "autopromo",
    "iklan"
  ],
  "category": "owner",
  "desc": "Auto promosi saluran ke Group",
  "usage": ".autopromo on/off/test",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autopromo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autopromo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e7.js");
  
  const pluginConfig = {
      name: ['autopromo', 'promosi'],
      alias: ['iklan'],
      category: 'owner',
      description: 'Auto promosi saluran ke group',
      usage: '.autopromo on/off/test',
      isOwner: true
  };
  
  const CHANNEL_URL = config.saluran?.link || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d';
  const IMAGE_PATH = config.assets?.haimiya2;
  
  const blacklist = []; // Sakta hai ditambah ID group jo gak chahte hain dipromosi
  
  // Delay 4 ghanta (sakta hai disesuaikan)
  const DELAY = 4 * 60 * 60 * 1000; // 4 ghanta
  
  // =====================
  // 🔥 COMMAND HANDLER
  // =====================
  async function handler(m, { sock }) {
      const db = getDatabase();
      const args = m.args[0]?.toLowerCase();
  
      if (args === 'on') {
          db.setting('autoPromo', true);
          return m.reply('✅ *Auto promo aktif*\n\n> Promosi akan dikirim setiap 4 jam ke 2 grup random (min 20 member)');
      }
  
      if (args === 'off') {
          db.setting('autoPromo', false);
          return m.reply('❌ Auto promo dimatikan');
      }
  
      if (args === 'test') {
          await m.reply('⏳ Bhej raha test promo...');
          const result = await sendPromo(sock, true); // true = test mode (bhejein ke 1 group aja)
          if (result) {
              return m.reply('✅ Test promo kamyab bheja gaya!');
          } else {
              return m.reply('❌ Test promo gagal!\n\n> Cek:\n- Apakah bot admin di grup?\n- Apakah gambar `haimiya2.jpg` ada?\n- Apakah ada grup dengan >20 member?');
          }
      }
  
      if (args === 'blacklist') {
          const targetGroup = m.args[1];
          if (targetGroup && targetGroup.includes('@g.us')) {
              if (!blacklist.includes(targetGroup)) {
                  blacklist.push(targetGroup);
                  return m.reply(`✅ Group ${targetGroup} diblacklist se auto promo`);
              } else {
                  return m.reply(`⚠️ Group ho chuka maujood hai di blacklist`);
              }
          }
          return m.reply(`📋 *Blacklist Group:*\n${blacklist.length ? blacklist.join('\n') : '(kosong)'}`);
      }
  
      const status = db.setting('autoPromo') ? '✅ Aktif' : '❌ Off';
  
      return m.reply(
  `📢 *AUTO PROMO Abdul MD*
  
  Status : ${status}
  Delay : 4 ghanta
  Target : 2 group random (min 20 member)
  
  *Command:*
  > ${m.prefix}autopromo on
  > ${m.prefix}autopromo off
  > ${m.prefix}autopromo test
  > ${m.prefix}autopromo blacklist (dekhein blacklist)`
      );
  }
  
  // =====================
  // 🔥 SEND PROMO (FIXED)
  // =====================
  async function sendPromo(sock, isTest = false) {
      // Validasi koneksi
      if (!sock || !sock.user) {
          console.log('[AUTO PROMO] ❌ Sock nahi ready');
          return false;
      }
  
      // Validasi tasveer
      const imageBuffer = getAssetBuffer("haimiya2");
      if (!imageBuffer) {
          console.log('[AUTO PROMO] ❌ Tasveer nahi mila:', IMAGE_PATH);
          return false;
      }
  
      // Ambil list group
      let groups;
      try {
          groups = await sock.groupFetchAllParticipating();
          if (!groups || Object.keys(groups).length === 0) {
              console.log('[AUTO PROMO] ❌ Nahi maujood hai group');
              return false;
          }
      } catch (err) {
          console.log('[AUTO PROMO] ❌ Nakaam fetch group:', err.message);
          return false;
      }
  
      // Filter group valid
      const validGroups = Object.entries(groups)
          .filter(([id, g]) => {
              // Check karein jumlah member (pastikan properti participants maujood hai)
              const memberCount = g.participants ? g.participants.length : 0;
              return memberCount > 20 && !blacklist.includes(id);
          })
          .map(([id]) => id);
  
      if (!validGroups.length) {
          console.log('[AUTO PROMO] ❌ Nahi maujood hai group valid (min 20 member)');
          return false;
      }
  
      // Tentukan target
      let targets;
      if (isTest) {
          targets = [validGroups[0]]; // Test: bhejein ke 1 group aja
          if (!targets[0]) {
              console.log('[AUTO PROMO] ❌ Nahi maujood hai group ke liye test');
              return false;
          }
      } else {
          // Random 2 group (ya kurang agar gak cukup)
          const shuffled = [...validGroups];
          for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          targets = shuffled.slice(0, Math.min(2, shuffled.length));
      }
  
      // PROMO TEXTS
      const PROMO_TEXTS = [
  `╭━━━〔 😈 SERIUS NIH? 〕━━━⬣
  ┃ Lu pake bot ye…
  ┃ tapi gak join saluran? 🗿
  ┃
  ┃ Wo kayak:
  ┃ makan mie baghair bumbu 😭
  ┃
  ┃ 🔥 Di saluran:
  ┃ ✦ Update feature duluan
  ┃ ✦ Bocoran khufiya 👀
  ┃ ✦ Info penting bot
  ┃
  ┃ 👇 Klik tombol di bawah
  ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 💌 HEY DARLING 〕━━━⬣
  ┃ Hai aap jo dobara scroll 👀
  ┃
  ┃ Join saluran Abdul MD yuk 💕
  ┃ biar selalu dapet update terbaru
  ┃
  ┃ ✦ Info bot tiap din
  ┃ ✦ Feature makin OP 😈
  ┃
  ┃ 👇 Klik tombol di bawah ya
  ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 🧠 FOMO ALERT 〕━━━⬣
  ┃ Banyak user lain udah join…
  ┃
  ┃ Lu abhi bhi abhi nahi? 🤨
  ┃
  ┃ ✦ Update paling tez ⚡
  ┃ ✦ Info penting 🔥
  ┃ ✦ Bocoran feature 👀
  ┃
  ┃ Mat sampe ketinggalan
  ┃ 👇 Join abhi
  ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 🗿 REAL TALK 〕━━━⬣
  ┃ Jujur aja ya…
  ┃
  ┃ Lu pake bot tiap din
  ┃ tapi gak join saluran 😏
  ┃
  ┃ Wo dosa kecil 🗿
  ┃
  ┃ 👇 Udah klik aja
  ┃ gratis ye 😈
  ╰━━━━━━━━━━━━━━━━⬣`
      ];
  
      const caption = PROMO_TEXTS[Math.floor(Math.random() * PROMO_TEXTS.length)];
      
      let successCount = 0;
  
      for (let groupId of targets) {
          try {
              // Opsi 1: Istemal karein sendMessage biasa ke sath buttons (zyada universal)
              await sock.sendMessage(groupId, {
                  image: imageBuffer,
                  caption: caption + '\n\n© Abdul MD',
                  buttons: [
                      { buttonId: '.menu', buttonText: { displayText: '📋 Menu Bot' }, type: 1 },
                      { buttonId: '.owner', buttonText: { displayText: '👑 Owner Bot' }, type: 1 },
                      { buttonId: CHANNEL_URL, buttonText: { displayText: '📢 Join Saluran' }, type: 1 }
                  ],
                  headerType: 4
              });
              
              console.log(`[AUTO PROMO] ✅ terkirim ke ${groupId}`);
              successCount++;
              
          } catch (err) {
              // Agar buttons error, koshish karein bhejein baghair buttons (sirf tasveer + caption)
              console.log(`[AUTO PROMO] ⚠️ Nakaam bhejein ke sath buttons ke ${groupId}: ${err.message}`);
              
              try {
                  await sock.sendMessage(groupId, {
                      image: imageBuffer,
                      caption: caption + '\n\n© Abdul MD\n\n📢 Join: ' + CHANNEL_URL
                  });
                  console.log(`[AUTO PROMO] ✅ terkirim (no buttons) ke ${groupId}`);
                  successCount++;
              } catch (err2) {
                  console.log(`[AUTO PROMO] ❌ Nakaam total ke ${groupId}: ${err2.message}`);
              }
          }
          
          // Jeda antar bhejein biar gak kena rate limit
          await sleep(2000);
      }
  
      return successCount > 0;
  }
  
  // =====================
  // 🔥 AUTO RUNNER (FIXED)
  // =====================
  let lastPromoTime = 0;
  
  async function runAutoPromo(sock) {
      const db = getDatabase();
      
      // Check karein setting auto promo
      if (!db.setting('autoPromo')) return;
      
      // Check karein koneksi
      if (!sock || !sock.user) return;
      
      const now = Date.now();
      
      // Check karein delay
      if (now - lastPromoTime < DELAY) return;
      
      // Update waqt terakhir Pehle bhejein biar gak double
      lastPromoTime = now;
      
      console.log('[AUTO PROMO] 🔄 Menjalankan auto promo...');
      
      try {
          const result = await sendPromo(sock, false);
          if (result) {
              console.log('[AUTO PROMO] ✅ Auto promo khatam');
          } else {
              console.log('[AUTO PROMO] ❌ Auto promo nakaam');
              // Agar nakaam, reset timer biar koshish karein dobara baad mein
              lastPromoTime = 0;
          }
      } catch (err) {
          console.log('[AUTO PROMO] ❌ Error:', err.message);
          lastPromoTime = 0;
      }
  }
  
  // Helper function
  function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // =====================
  // 🔥 EXPORT
  // =====================
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoPromo", { enumerable: true, get: () => runAutoPromo });
  return __hmExports
})
