// cr: Abdul MD
// owner/setwelcometype — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/setwelcometype.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setwelcometype",
  "command": [
    "setwelcometype",
    "welcometype",
    "welcomevariant",
    "welcomestyle"
  ],
  "category": "owner",
  "desc": "Mengatur variant tampilan welcome message",
  "usage": ".setwelcometype",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setwelcometype", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setwelcometype.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const fs = __hmDef(require("fs"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "setwelcometype",
    alias: ["welcometype", "welcomevariant", "welcomestyle"],
    category: "owner",
    description: "Mengatur variant tampilan welcome paigham",
    usage: ".setwelcometype",
    example: ".setwelcometype",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  const VARIANTS = {
    1: {
      name: "Canvas Image",
      desc: "Tasveer canvas ke sath Photo Profile",
      emoji: "🎨",
    },
    2: {
      name: "Carousel Cards",
      desc: "Kartu carousel interaktif ke sath tombol",
      emoji: "🃏",
    },
    3: {
      name: "Text Only",
      desc: "Paigham text minimalis baghair tasveer",
      emoji: "📝",
    },
    4: { name: "Group", desc: "ContextInfo group style", emoji: "👥" },
    5: { name: "Simple", desc: "Paigham text simple + foto profile", emoji: "✨" },
    6: { name: "Video", desc: "Bhejein video perkenalan", emoji: "🎥" },
    7: { name: "Interactive Quoted", desc: "Interactive paigham ke sath fake quoted", emoji: "💬" },
    8: { name: "Super Simple", desc: "Paigham text bohat singkat baghair hiasan", emoji: "👋" },
  };
  async function handler(m, { sock, db }) {
    const args = m.args || [];
    const variant = args[0]?.toLowerCase();
    const current = db.setting("welcomeType") || 1;
    if (variant && /^v?[1-8]$/.test(variant)) {
      const id = parseInt(variant.replace("v", ""));
      db.setting("welcomeType", id);
      await db.save();
      await m.reply(
        `✅ *WELCOME TYPE Tabdeel kiya gaya*\n\n` +
          `${VARIANTS[id].emoji} *V${id} — ${VARIANTS[id].name}*\n` +
          `_${VARIANTS[id].desc}_`,
      );
      return;
    }
    const rows = [];
    for (const [id, val] of Object.entries(VARIANTS)) {
      const mark = parseInt(id) === current ? " ✓" : "";
      rows.push({
        title: `${val.emoji} V${id}${mark} — ${val.name}`,
        description: val.desc,
        id: `${m.prefix}setwelcometype v${id}`,
      });
    }
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "👋 Chunein Tipe Khush aamdeed",
          sections: [{ title: "List Tipe Khush aamdeed", rows }],
        }),
      },
    ];
    const bodyText =
      `👋🎨 *WELCOME TYPE*\n\n` +
      `Atur tampilan paigham welcome waqt member naya dakhil hon group 🚪✨\n` +
      `Tipe on waqt ye: *V${current} — ${VARIANTS[current].name}* 🎯\n\n` +
      `*PENJELASAN TIPE:*\n\n` +
      `- *V1 Canvas Image* 🎨 — Bot bana raha tasveer canvas automatic berisi foto profil aur naam member jo naya join, lalu bheja gaya sebagai tasveer\n\n` +
      `- *V2 Carousel Cards* 🃏 — Menampilkan kartu carousel interaktif jo sakta hai di-swipe lengkap ke sath tombol action, cocok ke liye group jo chahte hain tampilan modern\n\n` +
      `- *V3 Text Only* 📝 — Paigham text biasa baghair tasveer sama sekali, ringan aur minimalis\n\n` +
      `- *V4 Group* 👥 — Menggunakan contextInfo bergaya group forward, tampilan rapi ke sath label newsletter\n\n` +
      `- *V5 Simple* ✨ — Paigham text sederhana disertai foto profile member jo join, nahi terlalu mencolok namun informatif\n\n` +
      `- *V6 Video* 🎥 — Mengirimkan video sambutan menarik dilengkapi caption selamat datang ke liye member\n\n` +
      `- *V7 Interactive Quoted* 💬 — Mengirimkan paigham interaktif aur fake quoted se shakhs jo join\n\n` +
      `- *V8 Super Simple* 👋 — Paigham text bohat singkat baghair hiasan (Misaal: Hai @user, welcome to group...)\n\n` +
      `> Chunein tipe welcome se tombol di bawah 👇`;
    await sock.sendButton(
      m.chat,
      getAssetBuffer("Abdul MD"),
      bodyText,
      m,
      { buttons },
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
