// cr: Abdul MD
// ai/feelbetter — satu file: metadata + kode feature (gabungan se engine3/plugins/ai/feelbetter.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "feelbetter",
  "command": [
    "feelbetter",
    "feelbetterbot",
    "healing"
  ],
  "category": "ai",
  "desc": "Chat ke sath FeelBetterBot — AI jo siap mendengarkan tanpa menghakimi",
  "usage": ".feelbetter <curhat/pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [
      "feeb"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/feelbetter", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/feelbetter.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { FeelBetter } = require("../../lib/ext/src/scraper/feeb.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "feelbetter",
    alias: ["fb", "feelbetterbot", "healing"],
    category: "ai",
    description: "Chat ke sath FeelBetterBot — AI jo siap mendengarkan baghair menghakimi",
    usage: ".feelbetter <curhat/sawal>",
    example: ".feelbetter lagi sedih nih",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
    if (!text) {
      return m.reply(
        `💚 *FeelBetterBot*\n\n` +
          `AI jo siap mendengarkan curhatan aap — baghair menghakimi, ke sath hangat aur empatik.\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}feelbetter <curhatan>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}feelbetter dobara sedih nih*\n` +
          `> *${m.prefix}feelbetter main capek banget belakangan*\n\n` +
          `_Bot ye nahi hai pengganti profesional, tapi sakta hai jadi tempat curhat jo aman_`
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await FeelBetter(text);
  
      if (!result.status) {
        await m.react("☢");
        return m.reply(
          `❌ *FeelBetter Nakaam*\n\n> ${result.error || "Gagal mendapatkan respons"}`
        );
      }
  
      await m.react("✅");
  
      const reply = `${result.answer}`;
      await m.reply(reply.length > 4096 ? reply.slice(0, 4096) + "..." : reply, {
        contextInfo: saluranCtx(),
      });
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      console.error(e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
