// cr: Abdul MD
// ───────── gens-emoji ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensEmoji = rpgCmd(["gens-emoji"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} anemo*\nHarap berikan naam emoji.`);
              try {
                let result = await genshindb.emojis(text);
                if (result) {
                  let response = `*Emoji Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Emoji nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.emojis("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Emoji jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensEmoji, 'gens-emoji')
