// cr: Abdul MD
// ───────── gens-enemy ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensEnemy = rpgCmd(["gens-enemy"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} ruin guard*\nHarap berikan naam musuh.`);
              try {
                let result = await genshindb.enemies(text);
                if (result) {
                  let response = `*Musuh Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                  response += `*Level:* ${result.level || "Data tidak tersedia"}\n`;
                  response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                  response += `*Element:* ${result.element || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Musuh nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.enemies("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Musuh jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensEnemy, 'gens-enemy')
