// cr: Abdul MD
// group/security — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "security",
    "antilinkwa",
    "antitagstatus",
    "antisw",
    "antiswgb",
    "antikdt",
    "antidokumen",
    "antifoto",
    "antivideo",
    "antivoice",
    "antinsfw"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature security",
  "usage": ".security <fitur> <on/off/kick/delete/warn>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/group/security", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/security.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  if (!global.groupSecurity) global.groupSecurity = {};
  
  const FEATURES = [
      'antilink',
      'antilinkwa',
      'antitagsw',
      'antisw',
      'antikudeta',
      'antiforward',
      'antibot',
      'antidokumen',
      'antifoto',
      'antivideo',
      'antisticker',
      'antivoice',
      'antinsfw',
      'antitoxic'
  ];
  
  const FEATURE_NAMES = {
      antilink: 'Anti Link Semua Website',
      antilinkwa: 'Anti Link Grup/Saluran WA',
      antitagsw: 'Anti Tag/Mention Status WA (SW)',
      antisw: 'Anti Kirim/Forward Status WA ke Grup',
      antikudeta: 'Anti Kudeta Admin (Demote/Promote Liar)',
      antiforward: 'Anti Pesan Terusan/Forward',
      antibot: 'Anti Bot Luar',
      antidokumen: 'Anti Kirim Dokumen/File',
      antifoto: 'Anti Kirim Foto/Gambar',
      antivideo: 'Anti Kirim Video',
      antisticker: 'Anti Kirim Sticker',
      antivoice: 'Anti Kirim Voice Note/Audio',
      antinsfw: 'Anti Gambar Dewasa (NSFW)',
      antitoxic: 'Anti Kata Kasar/Toxic'
  };
  
  let handler = async (m, { conn, text, isAdmin, isBotAdmin, isOwner, usedPrefix, command }) => {
      if (!m.isGroup) return m.reply('❌ Command ye sirf sakta hai istemal hota hai di mein group!');
      if (!isAdmin && !isOwner) return m.reply('❌ Sirf admin group ya owner jo sakta hai mengatur feature ye!');
      if (!isBotAdmin) return m.reply('❌ Bot zaroori hai menjadi Admin group terlebih dahulu!');
  
      const chat = m.chat;
      if (!global.groupSecurity[chat]) global.groupSecurity[chat] = {};
      const s = global.groupSecurity[chat];
  
      // Sync se database chat agar maujood hai
      if (global.db?.data?.chats?.[chat]) {
          const dbChat = global.db.data.chats[chat];
          if (!dbChat.groupSecurity) dbChat.groupSecurity = s;
      }
  
      const args = (text || '').toLowerCase().trim().split(/\s+/);
      let fitur = args[0];
      let action = args[1];
  
      const cmdLower = command.toLowerCase();
  
      // Auto-detect agar dipanggil via direct shortcut (.antitagsw, .antisw, .antikudeta, dll)
      if (FEATURES.includes(cmdLower)) {
          fitur = cmdLower;
          action = args[0];
      } else if (cmdLower === 'antilinkall') {
          fitur = 'antilink';
          action = args[0];
      } else if (cmdLower === 'antitagstatus') {
          fitur = 'antitagsw';
          action = args[0];
      } else if (cmdLower === 'antiswgroup' || cmdLower === 'antiswgc' || cmdLower === 'antiswgb') {
          fitur = 'antisw';
          action = args[0];
      } else if (cmdLower === 'antikdt') {
          fitur = 'antikudeta';
          action = args[0];
      }
  
      if (!fitur || (cmdLower === 'security' && !args[0])) {
          let listStatus = FEATURES.map(f => {
              const st = s[f]?.aktif ? `✅ On (${s[f].mode || 'delete'})` : '❌ Nonaktif';
              return `├─ 🛡️ *${f}:* ${st}`;
          }).join('\n');
  
          return m.reply(
  `╔══════════════════════════╗
  ║  🛡️ *GROUP SECURITY STATUS* 🛡️  ║
  ╚══════════════════════════╝
  
  ┌───❖ *STATUS Feature KEAMANAN* ❖───
  │
  ${listStatus}
  │
  └─────────────────────────
  
  📌 *Penggunaan:*
  ➤ ${usedPrefix}security <feature> on / delete (Delete karein Paigham)
  ➤ ${usedPrefix}security <feature> kick (Tendang Pelaku)
  ➤ ${usedPrefix}security <feature> warn (Beri Warning)
  ➤ ${usedPrefix}security <feature> off (Band karein Feature)
  
  💡 *Shortcut Tez Langsung:*
  ➤ ${usedPrefix}antitagsw on / kick / warn / off
  ➤ ${usedPrefix}antisw on / kick / warn / off
  ➤ ${usedPrefix}antikudeta on / off
  ➤ ${usedPrefix}antilink on / kick / warn / off
  ➤ ${usedPrefix}antilinkwa on / kick / warn / off
  
  *Pengecualian:* Number Bot, Owner Bot, & Admin Group 100% Kebal.`
          );
      }
  
      if (!FEATURES.includes(fitur)) {
          return m.reply(`❌ Feature *${fitur}* nahi dikenal!\n\n📋 *List Feature Tersedia:*\n${FEATURES.join(', ')}`);
      }
  
      if (!action || action === 'status') {
          const status = s[fitur]?.aktif ? `✅ On (Mode: *${s[fitur].mode || 'delete'}*)` : '❌ Nonaktif';
          return m.reply(`📋 *STATUS ${fitur.toUpperCase()}*\n🔹 *Naam Feature:* ${FEATURE_NAMES[fitur] || fitur}\n🔹 *Status:* ${status}`);
      }
  
      const setMode = (mode) => {
          s[fitur] = { aktif: true, mode: mode };
          if (global.db?.data?.chats?.[chat]) {
              global.db.data.chats[chat].groupSecurity = s;
              if (fitur === 'antilink') {
                  global.db.data.chats[chat].antilink = true;
                  global.db.data.chats[chat].antilinkMode = mode;
              } else if (fitur === 'antikudeta') {
                  global.db.data.chats[chat].antiKudeta = true;
              }
          }
      };
  
      if (action === 'on' || action === 'delete' || action === 'hapus' || action === 'enable') {
          setMode(fitur === 'antikudeta' ? 'kick' : 'delete');
          return m.reply(`🗑️ *${fitur.toUpperCase()} Kamyab DIAKTIFKAN!*\n\n• *Feature:* ${FEATURE_NAMES[fitur] || fitur}\n• *Mode:* ${fitur === 'antikudeta' ? 'Proteksi Kudeta (Auto Demote & Kick Pelaku)' : 'Hapus Pesan Otomatis'}\n• *Pengecualian:* Number Bot, Owner, & Admin Group aman (kebal).`);
      }
  
      if (action === 'kick') {
          setMode('kick');
          return m.reply(`⚡ *${fitur.toUpperCase()} MODE KICK DIAKTIFKAN!*\n\n• *Feature:* ${FEATURE_NAMES[fitur] || fitur}\n• *Mode:* Kick Pelaku Pelanggaran\n• *Pengecualian:* Number Bot, Owner, & Admin Group aman (kebal).`);
      }
  
      if (action === 'warn') {
          setMode('warn');
          return m.reply(`⚠️ *${fitur.toUpperCase()} MODE WARN DIAKTIFKAN!*\n\n• *Feature:* ${FEATURE_NAMES[fitur] || fitur}\n• *Mode:* Beri Warning (Warn)\n• *Pengecualian:* Number Bot, Owner, & Admin Group aman (kebal).`);
      }
  
      if (action === 'off' || action === 'mati' || action === 'disable') {
          delete s[fitur];
          if (global.db?.data?.chats?.[chat]) {
              global.db.data.chats[chat].groupSecurity = s;
              if (fitur === 'antilink') {
                  global.db.data.chats[chat].antilink = false;
              } else if (fitur === 'antikudeta') {
                  global.db.data.chats[chat].antiKudeta = false;
              }
          }
          return m.reply(`❌ *${fitur.toUpperCase()} TELAH DINONAKTIFKAN*`);
      }
  
      return m.reply(`❓ Aksi nahi dikenal. Istemal karein: on / delete / kick / warn / off`);
  };
  
  handler.help = [
      'security <fitur> <on/off/kick/delete/warn>',
      'antitagsw <on/off/kick/delete/warn>',
      'antisw <on/off/kick/delete/warn>',
      'antikudeta <on/off>',
      'antilink <on/off/kick/delete/warn>',
      'antilinkwa <on/off/kick/delete/warn>'
  ];
  handler.tags = ['group'];
  handler.command = /^(security|antilink|antilinkall|antilinkwa|antitagsw|antitagstatus|antisw|antiswgroup|antiswgc|antiswgb|antikudeta|antikdt|antiforward|antibot|antidokumen|antifoto|antivideo|antisticker|antivoice|antinsfw|antitoxic)$/i;
  handler.group = true;
  handler.admin = true;
  handler.botAdmin = true;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
