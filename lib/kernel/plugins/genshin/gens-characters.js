// cr: Abdul MD
// ───────── gens-characters ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensCharacters = rpgCmd(["gens-characters"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nHarap berikan naam karakter.`);
              try {
                let result = await genshindb.characters(text);
                if (result) {
                  let response = `*Karakter Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                  response += `*Vision:* ${result.vision || "Data tidak tersedia"}\n`;
                  response += `*Senjata:* ${result.weapon || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Karakter nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.characters("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Karakter jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensCharacters, 'gens-characters')
