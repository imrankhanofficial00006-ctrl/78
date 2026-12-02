// cr: Abdul MD
// ───────── gens-giconstellation ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensGiconstellation = rpgCmd(["gens-giconstellation"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nHarap berikan naam karakter ke liye talash kar raha konstelasinya.`);
              try {
                let result = await genshindb.constellations(text);
                if (result && result.length > 0) {
                  let response = `*Konstelasi mila ke liye karakter ${text}:*\n\n`;
                  result.forEach((constellation, index) => {
                    response += `*${index + 1}. ${constellation.name}*\n`;
                    response += `_${constellation.effect}_\n\n`;
                    response += `*Unlock At:* C${constellation.unlock || "Data tidak tersedia"}`;
                    if (index < result.length - 1) response += "\n\n";
                  });
                  reply(response);
                } else {
                  reply(`Konstelasi ke liye karakter '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                reply(`*Nahi Mila*\n\n*Konstelasi ke liye karakter '${text}' nahi mila.`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensGiconstellation, 'gens-giconstellation')
