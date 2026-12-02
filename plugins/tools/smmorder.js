// cr: Abdul MD
// tools/smmorder — satu file: metadata + kode feature (gabungan se engine8/plugins/tools/smmorder.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "smmorder",
  "command": [
    "smmorder",
    "smmbuy",
    "ordermm"
  ],
  "category": "tools",
  "desc": "Order layanan Suntik Sosmed (SMM) — followers, likes, views, dll",
  "usage": ".smmorder <service_id> <link/target> <jumlah> [komentar]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/smmorder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/smmorder.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const { getAssetBuffer, loadAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e8.js");
  const axios = __hmDef(require("axios"));
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { formatAlipError } = require("../../lib/ext/src/lib/haimiya-alip-error.js");
  
  const pluginConfig = {
    name: "smmorder",
    alias: ["smmbuy", "orderMM"],
    category: "tools",
    description: "Order layanan Suntik Sosmed (SMM) — followers, likes, views, dll",
    usage: ".smmorder <service_id> <link/target> <jumlah> [komentar]",
    example: ".smmorder 321 https://instagram.com/username 1000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const boldSansMap = (() => {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const digits = "0123456789";
    const map = {};
    const addRange = (src, startCode) => {
      for (let i = 0; i < src.length; i++) map[src[i]] = String.fromCodePoint(startCode + i);
    };
    addRange(upper, 0x1d5d4);
    addRange(lower, 0x1d5ee);
    addRange(digits, 0x1d7ec);
    return map;
  })();
  const toBoldSans = (str) => String(str).split("").map((c) => boldSansMap[c] || c).join("");
  
  const fmtRp = (n) => "Rp" + Number(n || 0).toLocaleString("id-ID");
  
  let cachedHeaderMedia = null;
  async function getHeaderMedia(sock) {
    if (cachedHeaderMedia) return cachedHeaderMedia;
    try {
      const buf = await loadAssetBuffer("Abdul MD");
      cachedHeaderMedia = await prepareWAMessageMedia(
        { image: buf },
        { upload: sock.waUploadToServer }
      );
    } catch (e) {
      console.log("[smmorder] nakaam load header media:", e.message);
      cachedHeaderMedia = null;
    }
    return cachedHeaderMedia;
  }
  
  async function sendInteractive(m, sock, { bodyText, buttons, subtitle }) {
    const headerMedia = await getHeaderMedia(sock);
  
    const content = {
      viewOnceMessage: {
        message: {
          messageContextInfo: {},
          interactiveMessage: {
            header: {
              title: config.bot?.name || "Bot",
              subtitle: subtitle || "SMM Panel",
              hasMediaAttachment: !!headerMedia,
              ...(headerMedia ? { imageMessage: headerMedia.imageMessage } : {}),
            },
            body: { text: bodyText },
            footer: { text: "👇 Tap tombol di bawah" },
            contextInfo: { mentionedJid: [m.sender] },
            nativeFlowMessage: { buttons },
          },
        },
      },
    };
  
    const msg = generateWAMessageFromContent(m.chat, content, {
      quoted: m,
      userJid: sock.user.jid,
    });
  
    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
  }
  
  async function handler(m, { sock, args }) {
    const prefix = m.prefix || config.command?.prefix || ".";
  
    try {
      const baseUrl = config.alipshop?.baseUrl;
      const apiKey  = config.alipshop?.apiKey;
  
      if (!apiKey) {
        return m.reply("⚠️ API key Alip Shop abhi nahi di-set di config.js (config.alipshop.apiKey).");
      }
  
      const [service, link, quantityRaw, ...commentParts] = args;
  
      if (!service || !link || !quantityRaw) {
        const bodyText = service
          ? `◇ ${toBoldSans("LANJUTKAN ORDER")} ◇\n\n` +
            `Layanan \`${service}\` udah dipilih ✅\n\n` +
            `Tinggal ketik:\n` +
            `\`${prefix}smmorder ${service} <link> <jumlah>\`\n\n` +
            `Misaal:\n\`${prefix}smmorder ${service} https://instagram.com/username 1000\``
          : `◇ ${toBoldSans("CARA ORDER")} ◇\n\n` +
            `\`${prefix}smmorder <service_id> <link> <jumlah> [komentar]\`\n\n` +
            `Misaal:\n\`${prefix}smmorder 321 https://instagram.com/username 1000\`\n\n` +
            `Abhi nahi tau ID layanan? Check karein list dulu.`;
  
        return sendInteractive(m, sock, {
          bodyText,
          subtitle: service ? `Layanan ${service} dipilih` : "Format Order",
          buttons: [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "📦 Lihat Layanan",
                id: `${prefix}smmservices`,
              }),
            },
          ],
        });
      }
  
      const quantity = parseInt(quantityRaw, 10);
      if (isNaN(quantity) || quantity <= 0) {
        return m.reply("❌ Jumlah zaroori hai berupa number zyada se 0.");
      }
      if (!/^https?:\/\//i.test(link)) {
        return m.reply("❌ Link/target zaroori hai berupa URL jo valid (diawali http:// ya https://).");
      }
  
      const body = { service, link, quantity };
      if (commentParts.length) body.comments = commentParts.join(" ").replace(/\\n/g, "\n");
  
      await m.react("🕕");
  
      const { data } = await axios.post(`${baseUrl}/smm/order`, body, {
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        timeout: 20000,
      });
  
      if (!data?.status) {
        await m.react("☢");
        return m.reply(`❌ Order nakaam.\n${data?.message || ""}`);
      }
  
      const bodyText =
        `◇ ${toBoldSans("ORDER BERHASIL")} ◇\n\n` +
        `▸ Order ID    : \`${data.order_id}\`\n` +
        `▸ Provider ID : \`${data.provider_order_id}\`\n` +
        `▸ Layanan     : ${data.service}\n` +
        `▸ Biaya       : ${fmtRp(data.charge)}\n` +
        `▸ Balance Awal  : ${fmtRp(data.start_balance)}\n` +
        `▸ Balance Akhir : ${fmtRp(data.end_balance)}\n\n` +
        `${data.message || ""}`;
  
      await sendInteractive(m, sock, {
        bodyText,
        subtitle: "Order Berhasil",
        buttons: [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "📊 Cek Status",
              id: `${prefix}smmstatus ${data.order_id}`,
            }),
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🛒 Order Lagi",
              id: `${prefix}smmservices`,
            }),
          },
        ],
      });
  
      await m.react("✅");
    } catch (error) {
      console.log("[smmorder]", error);
      await m.react("☢");
      if (error.response) {
        return m.reply(formatAlipError(error));
      }
      
      try {
        await m.reply("❌ Koi error aa gaya hai waqt memproses order. Koshish karein dobara.");
      } catch {
        m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
