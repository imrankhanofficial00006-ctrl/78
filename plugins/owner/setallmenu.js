// cr: Abdul MD
// owner/setallmenu — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/setallmenu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setallmenu",
  "command": [
    "setallmenu",
    "allmenuvariant",
    "allmenustyle"
  ],
  "category": "owner",
  "desc": "Mengatur variant tampilan allmenu",
  "usage": ".setallmenu <v1-v9>",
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
module.exports = __hm.plugin("owner/setallmenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setallmenu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
    name: "setallmenu",
    alias: ["allmenuvariant", "allmenustyle"],
    category: "owner",
    description: "Mengatur variant tampilan allmenu",
    usage: ".setallmenu <v1-v9>",
    example: ".setallmenu v2",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const VARIANTS = {
    v1: {
      id: 1,
      name: "ALLMENU BASIC",
      desc: "ye mengikuti se setreply",
      emoji: "📝",
    },
    v2: {
      id: 2,
      name: "ALLMENU PREMIUM",
      desc: "",
      emoji: "🖼️",
    },
    v5: {
      id: 5,
      name: "ALLMENU NATIVEFLOW",
      desc: "Tampilan native flow premium ke sath video & cuaca",
      emoji: "✨",
    },
    v6: {
      id: 6,
      name: "ALLMENU LOCATION",
      desc: "Tampilan location paigham baghair tombol interaktif",
      emoji: "📍",
    },
    v9: {
      id: 9,
      name: "ALLMENU DEFAULT • SC VARIANT",
      desc: "Tampilan default AllMenu jo diambil se varian SC jo diberikan",
      emoji: "🌸",
    },
  };
  
  async function handler(m, { sock, db }) {
    const args = m.args || [];
    const variant = args[0]?.toLowerCase();
  
    if (variant) {
      const selected = VARIANTS[variant];
      if (!selected) {
        await m.reply(`❌ *VARIANT Nahi VALID*\n\nGunakan: *v1*, *v2*, *v5*, *v6*, ya *v9*`);
        return;
      }
  
      db.setting("allmenuVariant", selected.id);
      await db.save();
  
      await m.reply(
        `✅ *ALLMENU VARIANT Tabdeel kiya gaya*\n\n` +
        `${selected.emoji} *V${selected.id} — ${selected.name}*\n` +
        `_${selected.desc}_`,
      );
      return;
    }
  
    const current =
      db.setting("allmenuVariant") || config.ui?.allmenuVariant || 9;
  
    const rows = [];
    for (const [key, val] of Object.entries(VARIANTS)) {
      const mark = val.id === current ? " ✓" : "";
      rows.push({
        title: `${val.emoji} ${key.toUpperCase()}${mark} — ${val.name}`,
        description: val.desc,
        id: `${m.prefix}setallmenu ${key}`,
      });
    }
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "📋 Chunein Variant Allmenu",
          sections: [{ title: "List Variant Allmenu", rows }],
        }),
      },
    ];
  
    const bodyText =
      `📋📑 *ALLMENU VARIANT*\n\n` +
      `Atur tampilan allmenu jo menampilkan tamam list command bot mein satu halaman 📖✨\n` +
      `Variant on waqt ye: *V${current} — ${VARIANTS[`v${current}`]?.name || "Namaloom"}* 🎯\n\n` +
      `*PENJELASAN VARIANT:*\n\n` +
      `- *V1 Simple Text* 📝 — Commands ki list ditampilkan sebagai text biasa baghair tasveer ya contextInfo, paling ringan aur tez dimuat\n\n` +
      `- *V2 Image + Context* 🖼️ — Tasveer header allmenu + full contextInfo ke sath label forwarded newsletter, tampilan standar jo informatif\n\n` +
      `- *V3 Document* 📄 — Allmenu bheja gaya sebagai file document ke sath thumbnail kecil aur verified quoted reply, terlihat seperti file resmi\n\n` +
      `- *V4 Interactive Button* 🔘 — Paigham interaktif ke sath tombol single_select ke liye memilih category aur quick_reply ke liye navigasi, tampilan modern\n\n` +
      `- *V5 NativeFlow* ✨ — NativeFlow paigham ke sath limited_time_offer badge aur interactive buttons, tampilan paling premium aur eye-catching\n\n` +
      `> Chunein variant allmenu se tombol di bawah 👇
  
  🌸 *V9* hai tampilan AllMenu default waqt ye.`;
  
    await sock.sendButton(
      m.chat,
      getAssetBuffer("Abdul MD"),
      bodyText,
      m,
      { buttons },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
