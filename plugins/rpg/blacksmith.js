// cr: Abdul MD
// rpg/blacksmith — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/blacksmith.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "blacksmith",
  "command": [
    "blacksmith",
    "tempa",
    "forge",
    "pandai"
  ],
  "category": "rpg",
  "desc": "Tempa senjata aur armor se material",
  "usage": ".blacksmith <item>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/blacksmith", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blacksmith.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "blacksmith",
    alias: ["tempa", "forge", "pandai"],
    category: "rpg",
    description: "Tempa senjata aur armor se material",
    usage: ".blacksmith <item>",
    example: ".blacksmith sword",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 1,
    isEnabled: true,
  };
  
  const RECIPES = {
    sword: { materials: { iron: 3, wood: 2 }, result: "sword", name: "⚔️ Pedang Besi", exp: 200, price: 500 },
    shield: { materials: { iron: 4, leather: 2 }, result: "shield", name: "🛡️ Perisai Besi", exp: 250, price: 600 },
    helmet: { materials: { iron: 2, leather: 1 }, result: "helmet", name: "⛑️ Helm Besi", exp: 150, price: 400 },
    armor: { materials: { iron: 5, leather: 3 }, result: "armor", name: "🦺 Armor Besi", exp: 350, price: 800 },
    axe: { materials: { iron: 2, wood: 3 }, result: "axe", name: "🪓 Kapak Besi", exp: 180, price: 450 },
    pickaxe: { materials: { iron: 3, wood: 2 }, result: "pickaxe", name: "⛏️ Beliung", exp: 180, price: 450 },
    bow: { materials: { wood: 4, string: 2 }, result: "bow", name: "🏹 Busur", exp: 200, price: 500 },
    arrow: { materials: { wood: 1, iron: 1 }, result: "arrow", name: "🏹 Anak Panah x10", exp: 50, price: 100, qty: 10 },
    goldsword: { materials: { gold: 5, diamond: 2, iron: 3 }, result: "goldsword", name: "🗡️ Pedang Emas", exp: 500, price: 2000 },
    diamondarmor: { materials: { diamond: 8, iron: 5, leather: 3 }, result: "diamondarmor", name: "💎 Armor Berlian", exp: 800, price: 5000 },
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const itemName = args[0]?.toLowerCase();
  
    if (!itemName) {
      let txt = `Halo petualang! Khush aamdeed di tempat Pandai Besi! 🔨⚒️\nAda jo sakta hai kubantu tempa din ye?\n\n`;
      txt += `*List Senjata & Armor:*\n`;
  
      for (const [key, recipe] of Object.entries(RECIPES)) {
        const mats = Object.entries(recipe.materials)
          .map(([m, qty]) => `${qty}x ${m}`)
          .join(", ");
        txt += `\n*${recipe.name}*\n`;
        txt += `📦 Bahan: ${mats}\n`;
        txt += `📈 EXP: +${recipe.exp}\n`;
        txt += `👉 Ketik: \`.blacksmith ${key}\`\n`;
      }
      txt += `\n💡 *Tips:* Materialnya sakta hai dicari lewat \`.mining\` ya \`.hunt\` lho!`;
  
      return m.reply(txt);
    }
  
    const recipe = RECIPES[itemName];
    if (!recipe) {
      return m.reply(`Hadeh, panduan bikin apaan tuh? Nggak maujood hai di catatanku kak! 😂\nCek list jo bener pake \`.blacksmith\` ya!`);
    }
  
    const missingMaterials = [];
    for (const [material, needed] of Object.entries(recipe.materials)) {
      const have = user.inventory[material] || 0;
      if (have < needed) {
        missingMaterials.push(`• ${material}: ${have}/${needed}`);
      }
    }
  
    if (missingMaterials.length > 0) {
      return m.reply(`Eits, bahannya abhi nahi cukup banayein nempa *${recipe.name}* nih! 😭\n\nKekurangannya:\n${missingMaterials.join("\n")}\n\nKumpulin dulu deh, naya balik ke sini! 🏃💨`);
    }
  
    await m.react("🔨");
    await m.reply(`Ting! Ting! Cshhh... 🔥🔨\nMenempa logam ke liye bana raha *${recipe.name}*... Prosesnya bakal sedikit makan waqt!`);
    await new Promise((r) => setTimeout(r, 4000));
  
    for (const [material, needed] of Object.entries(recipe.materials)) {
      user.inventory[material] -= needed;
      if (user.inventory[material] <= 0) delete user.inventory[material];
    }
  
    const resultQty = recipe.qty || 1;
    user.inventory[recipe.result] = (user.inventory[recipe.result] || 0) + resultQty;
  
    await addExpWithLevelCheck(sock, m, db, user, recipe.exp);
    db.save();
  
    await m.react("✅");
  
    let txt = `TEMPAAN Kamyab KAK! ⚔️🛡️\n\n`;
    txt += `Gila, hasilnya rapi banget! Ye barang buatan tangan hum:\n`;
    txt += `🔨 Item: *${recipe.name}*\n`;
    txt += `📊 Jumlah: *+${resultQty}*\n`;
    txt += `📈 EXP Crafting: *+${recipe.exp}*\n\n`;
    txt += `Siap banayein dipake berantem nih! 😎🔥`;
  
    return m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
