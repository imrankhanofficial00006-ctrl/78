// cr: Abdul MD
// ───────── gens-wildlife ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensWildlife = rpgCmd(["gens-wildlife"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} snowboar*\nHarap berikan naam binatang liar.`);
              try {
                let result = await genshindb.wildlife(text);
                if (result) {
                  let response = `*Binatang Liar Mila: ${result.name}*\n\n` + `_${result.description || "Data tidak tersedia"}_\n\n` + `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n` + `*Habitat:* ${result.habitat || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Binatang liar nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.wildlife("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Binatang liar jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensWildlife, 'gens-wildlife')
