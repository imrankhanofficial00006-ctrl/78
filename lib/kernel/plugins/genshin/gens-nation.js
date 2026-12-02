// cr: Abdul MD
// ───────── gens-nation ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensNation = rpgCmd(["gens-nation"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
            if (!text) return reply(`Misaal: *${haimiya} mondstadt*\nHarap berikan naam wilayah ya nasionalitas.`);
              try {
                let result = await genshindb.geographies(text);
                if (result) {
                  let response = `*Maloomat Wilayah Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                  response += `*Area:* ${result.area || "Data tidak tersedia"}\n`;
                  response += `*Region:* ${result.region || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Maloomat wilayah nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.geographies("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Wilayah jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensNation, 'gens-nation')
