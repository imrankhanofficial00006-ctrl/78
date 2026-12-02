// cr: Abdul MD
// tools/instagram-stalker — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "instagram-stalker",
    "igstalker"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature instagram-stalker",
  "usage": ".instagram-stalker <username>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/instagram-stalker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/instagram-stalker.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`📸 *INSTAGRAM STALKER*\n\nMasukkan username Instagram!\nMisaal:\n${usedPrefix + command} cristiano`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let username = text.replace(/[@\s]/g, '').trim();
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/instagram-stalker?apikey=${apiKey}&username=${encodeURIComponent(username)}`;
  
          let res = await fetch(apiUrl);
          let json = await res.json();
  
          if (!json.status) throw new Error(json.error || json.message || "Profil Instagram tidak ditemukan atau akun di-private.");
  
          let data = json.result || {};
          let caption = `📸 *INSTAGRAM PROFILE STALKER*\n\n`;
          caption += `👤 *Username:* @${data.username || username}\n`;
          caption += `📛 *Naam:* ${data.fullName || data.name || '-'}\n`;
          caption += `👥 *Followers:* ${data.followers || data.follower_count || '-'}\n`;
          caption += `🫂 *Following:* ${data.following || data.following_count || '-'}\n`;
          caption += `🖼️ *Postingan:* ${data.posts || data.media_count || '-'}\n`;
          caption += `🔒 *Private:* ${data.is_private ? 'Ya 🔒' : 'Tidak 🔓'}\n`;
          caption += `✅ *Verified:* ${data.is_verified ? 'Ya 🔵' : 'Tidak'}\n`;
          if (data.bio || data.biography) caption += `📝 *Bio:*\n${data.bio || data.biography}\n`;
          caption += `\n✅ *Request by:* ${m.pushName || 'User'}`;
  
          let pp = data.profile_pic_url || data.profilePic || data.avatar;
          if (pp) {
              await conn.sendMessage(m.chat, {
                  image: { url: pp },
                  caption: caption
              }, { quoted: m });
          } else {
              await m.reply(caption);
          }
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *IG Stalker Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['instagram-stalker <username>', 'igstalker <username>'];
  handler.tags = ['tools'];
  handler.command = /^(instagram-stalker|igstalker|stalkig|igstalk)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
