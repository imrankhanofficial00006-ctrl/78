// cr: Abdul MD
// premium/am-prem2 — satu file: metadata + kode feature (gabungan se engine2/plugins/premium/am-prem2.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "alightmotionprem",
    "amprem2",
    "ampremverify2",
    "ampverify"
  ],
  "category": "premium",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature amprem2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/am-prem2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/am-prem2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /* 
   * Name   : Alight Motion Prem V2 
   * Type   : ESM 
   * Url    : https://am.neonode.my.id 
   */ 
  
  const axios = __hmDef(require("axios"));
  
  const API_URL = 'https://am.neonode.my.id/api';
  
  // Session sementara ke liye menyimpan email user
  const sessions = new Map();
  
  /**
   * Fungsi untuk mengirim magic link
   */
  async function sendLink(email) {
    try {
      const { data } = await axios.post(
        `${API_URL}/send-link`,
        { email },
        {
          headers: { 'content-type': 'application/json' },
          timeout: 30000
        }
      );
      return data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
  
  /**
   * Fungsi untuk memverifikasi magic link
   */
  async function verifyLink(email, magicLink) {
    try {
      const { data } = await axios.post(
        `${API_URL}/verify-link`,
        { email, magicLink },
        {
          headers: { 'content-type': 'application/json' },
          timeout: 30000
        }
      );
      return data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
  
  /**
   * Fungsi untuk memvalidasi format email
   */
  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  
  // Tambahkan isOwner di parameter
  let handler = async (m, { conn, text, usedPrefix, command, isOwner }) => {
    // --- Izafi LOGIKA BYPASS PREMIUM ---
    let chat = global.db.data.chats[m.chat] || {};
    let user = global.db.data.users[m.sender] || {};
    let isPremium = user.premium;
    let amMode = chat.am_mode;
  
    // Agar AM Mode mati Aur user nahi hai premium Aur nahi hai owner, tolak aksesnya
    if (!amMode && !isPremium && !isOwner) {
        return m.reply(`❌ *Akses Ditolak!*\n\nFitur ye sirf user *Premium*. \nMintalah owner bot ke liye mengaktifkan *AM Mode* (Ketik: *${usedPrefix}ammode on*) agar feature ye gratis istemal hota hai di group ye!`);
    }
    // ----------------------------------------
  
    text = text?.trim();
  
    /* ============================================================
       VERIFY MAGIC LINK
    ============================================================ */
    if (command === 'ampremverify2' || command === 'ampverify') {
      if (!text) {
        return m.reply(
          `❌ *Magic link abhi nahi diberikan*\n\n` +
          `Contoh:\n` +
          `${usedPrefix}${command} https://am.neonode.my.id/...`
        );
      }
  
      const session = sessions.get(m.sender);
      if (!session) {
        return m.reply(
          `❌ *Session nahi mila*\n\n` +
          `Meherbani kar ke shuru karein ulang ke sath:\n` +
          `${usedPrefix}amprem2 email@gmail.com`
        );
      }
  
      await m.reply('⏳ Memverifikasi magic link...');
      
      const result = await verifyLink(session.email, text);
      
      if (!result?.success) {
        return m.reply(
          `❌ *Verifikasi nakaam*\n\n` +
          `${result?.message || 'Magic link tidak valid atau sudah kedaluwarsa.'}`
        );
      }
  
      // Delete karein sesi baad kamyab
      sessions.delete(m.sender);
      
      // ======== FORMAT Nateeja Kamyab ========
      let resMsg = `✅ *Kamyab diverifikasi!*\n`;
      resMsg += `📝 ${result.message || 'verifikasi berhasil, premium aktif.'}\n\n`;
      
      if (result.data) {
        const d = result.data;
        
        resMsg += `👤 *INFO AKUN*\n`;
        resMsg += `• *Email:* ${d.email || '-'}\n`;
        resMsg += `• *UID:* ${d.uid || '-'}\n`;
        resMsg += `• *Status:* ${d.status || '-'}\n\n`;
        
        resMsg += `💎 *INFO PREMIUM*\n`;
        resMsg += `• *Plan:* ${d.planName || '-'}\n`;
        resMsg += `• *Tipe:* ${d.subscriptionType || '-'}\n`;
        resMsg += `• *Membership:* ${d.membershipStatus || '-'}\n`;
        resMsg += `• *Order ID:* ${d.orderId || '-'}\n`;
        resMsg += `• *Berlaku Sampai:* ${d.validUntil || '-'}`;
      }
  
      // Bhejein paigham Info Akun & Premium baghair ID Token
      return m.reply(resMsg);
    }
  
    /* ============================================================
       SEND MAGIC LINK
    ============================================================ */
    if (!text) {
      return m.reply(
        `✨ *Alight Motion Premium V2*\n\n` +
        `Daalein email aap.\n\n` +
        `Contoh:\n` +
        `${usedPrefix}${command} email@gmail.com\n\n` +
        `Baad magic link diterima, istemal karein:\n` +
        `${usedPrefix}ampverify <magic-link>`
      );
    }
  
    const email = text.split(/\s+/)[0].trim();
    
    if (!validEmail(email)) {
      return m.reply(
        `❌ *Email ghalat hai*\n\n` +
        `Contoh:\n` +
        `${usedPrefix}${command} email@gmail.com`
      );
    }
  
    await m.reply(
      `⏳ *Bhej raha magic link...*\n\n` +
      `📧 Email: ${email}`
    );
  
    const result = await sendLink(email);
    
    if (!result?.success) {
      return m.reply(
        `❌ *Bhejne mein nakami hui magic link*\n\n` +
        `${result?.message || 'Terjadi kesalahan pada server.'}`
      );
    }
  
    // Save karein email ke mein memori/session sementara
    sessions.set(m.sender, { email, createdAt: Date.now() });
    
    return m.reply(
      `✅ *Magic link kamyab bheja gaya!*\n\n` +
      `📧 Email: ${email}\n\n` +
      `📩 Meherbani kar ke check karein inbox ya folder spam.\n` +
      `🔗 Salin magic link jo bheja gaya.\n\n` +
      `Kemudian bhejein:\n` +
      `${usedPrefix}ampverify <magic-link>\n\n` +
      `⚠️ Mat bagikan magic link kepada shakhs lain.`
    );
  };
  
  handler.help = ['amprem2 <email>', 'ampremverify2 <magic-link>'];
  handler.tags = ['premium'];
  handler.command = ['amprem2', 'alightmotionprem', 'ampremverify2', 'ampverify'];
  // handler.premium = true // Delete kiya gaya/dicomment agar blok bypass custom di atas sakta hai dieksekusi
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
