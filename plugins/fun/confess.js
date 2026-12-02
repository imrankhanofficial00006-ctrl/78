// cr: Abdul MD
// fun/confess — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/confess.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "confess",
  "command": [
    "confess",
    "confession",
    "menfess",
    "anonim"
  ],
  "category": "fun",
  "desc": "bhejein Message anonim ke seseorang",
  "usage": ".confess nomor|pesan",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/confess", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/confess.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "confess",
    alias: ["confession", "menfess", "anonim"],
    category: "fun",
    description: "Bhejein paigham anonim ke seseorang",
    usage: ".confess number|paigham",
    example: ".confess 6281234567890|Hai, aku suka kamu!",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };
  
  if (!global.confessData) global.confessData = new Map();
  
  async function handler(m, { sock }) {
    const input = m.fullArgs?.trim() || m.text?.trim();
  
    if (!input || !input.includes("|")) {
      let txt = `💌 *LAYANAN MENFESS ANONIM* 💌\n\n`;
      txt += `Chahte hain ngirim paigham khufiya ke gebetan ya dost baghair ketahuan? Sakta hai banget kak!\n\n`;
      txt += `*Cara Istemal karein:*\n`;
      txt += `👉 \`${m.prefix}confess number|paigham\`\n\n`;
      txt += `*Contoh:*\n`;
      txt += `> \`${m.prefix}confess 6281234567890|Hai kak, main suka deh liat senyum aap!\`\n\n`;
      txt += `> 🤫 _Tenang aja, identitas aap 100% aman aur dirahasiakan!_`;
      return m.reply(txt);
    }
  
    const [rawNumber, ...messageParts] = input.split("|");
    const message = messageParts.join("|").trim();
  
    if (!rawNumber || !message) {
      return m.reply(`Aduh kak formatnya ghalat! 😅\n\nCoba ketik gini: \`${m.prefix}confess number|paigham\``);
    }
  
    let targetNumber = rawNumber.trim().replace(/[^0-9]/g, "");
  
    if (targetNumber.startsWith("0")) {
      targetNumber = "62" + targetNumber.slice(1);
    }
  
    if (targetNumber.length < 10 || targetNumber.length > 15) {
      return m.reply(`Hmm, number tujuan jo aap masukin kayaknya nggak valid deh kak! 🤔`);
    }
  
    const targetJid = targetNumber + "@s.whatsapp.net";
    const senderNumber = m.sender.split("@")[0];
  
    if (targetNumber === senderNumber) {
      return m.reply(`Ih masa ngirim menfess banayein diri sendiri sih kak? Kasih banayein shakhs lain dong! 😂`);
    }
  
    try {
      const [onWa] = await sock.onWhatsApp(targetNumber);
      if (!onWa?.exists) {
        return m.reply(`Yah kak, number \`${targetNumber}\` ternyata nggak terdaftar di WhatsApp! 😔`);
      }
    } catch (e) {}
  
    if (message.length < 5) {
      return m.reply(`Pesannya kependekan kak! Minimal 5 karakter ya biar zyada bermakna. 📝`);
    }
  
    if (message.length > 1000) {
      return m.reply(`Wah pesannya kepanjangan kak! Maksimal 1000 karakter ya biar bacanya nggak pusing. 📜`);
    }
  
    const confessText = `💌 *Maujood hai Paigham Khufiya Banayein Aap KAK!* 💌\n\n` +
      `Sstt.. Maujood hai seseorang jo diam-diam ngirim paigham banayein aap nih:\n\n` +
      `💬 *Isi Paigham:*\n` +
      `\`\`\`${message}\`\`\`\n\n` +
      `> 🔒 _Pesan ye bheja gaya secara anonim (identitas pengirim dirahasiakan)._\n` +
      `> ✉️ _Kamu sakta hai reply karein paigham ye kok! Tinggal *REPLY* aja pesannya ya!_`;
  
    try {
      const sentMsg = await sock.sendMessage(targetJid, {
        text: confessText,
        contextInfo: {
          forwardingScore: 99,
          isForwarded: true,
        },
      });
  
      global.confessData.set(sentMsg.key.id, {
        senderJid: m.sender,
        senderChat: m.chat,
        targetJid: targetJid,
        createdAt: Date.now(),
      });
  
      setTimeout(() => {
        global.confessData.delete(sentMsg.key.id);
      }, 24 * 60 * 60 * 1000);
  
      let successTxt = `✅ *MENFESS Kamyab TERKIRIM!* ✅\n\n`;
      successTxt += `> 📱 Terkirim ke: \`${targetNumber}\`\n`;
      successTxt += `> 🔒 Identitas aap aman sentosa!\n\n`;
      successTxt += `> _Nanti agar dia reply karein pesannya, main bakal langsung terusin ke sini kak! Santai aja_ 😉`;
      await m.reply(successTxt);
    } catch (error) {
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  async function replyHandler(m, { sock }) {
    if (!m.quoted) return false;
  
    const quotedId = m.quoted?.id || m.quoted?.key?.id;
    if (!quotedId) return false;
  
    const confessInfo = global.confessData.get(quotedId);
    if (!confessInfo) return false;
  
    if (m.sender !== confessInfo.targetJid) return false;
  
    const replyMessage = m.body?.trim();
    if (!replyMessage) return false;
  
    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
    const replyText = `💌 *Maujood hai BALASAN MENFESS NIH KAK!* 💌\n\n` +
      `Shakhs jo aap kirimin menfess tadi barusan reply karein pesanmu:\n\n` +
      `💬 *Isi Balasan:*\n` +
      `\`\`\`${replyMessage}\`\`\`\n\n` +
      `> 🔒 _Tenang, identitas aap abhi bhi aman!_`;
  
    try {
      await sock.sendMessage(confessInfo.senderChat, {
        text: replyText,
        contextInfo: {
          forwardingScore: 9999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: saluranId,
            newsletterName: saluranName,
            serverMessageId: 127,
          },
        },
      });
  
      await sock.sendMessage(m.chat, {
        text: `✅ Sip kak! Balasan aap udah main sampaikan ke pengirim rahasianya.`,
      });
  
      global.confessData.delete(quotedId);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "replyHandler", { enumerable: true, get: () => replyHandler });
  return __hmExports
})
