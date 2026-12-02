// cr: Abdul MD
// ───────── gens-namacard ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensNamacard = rpgCmd(["gens-namacard"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} anemo flare*\nHarap berikan naam kartu naam.`);
              try {
                let result = await genshindb.namecards(text);
                if (result) {
                  let response = `*Kartu Naam Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                  response += `*Unlock:* ${result.unlock || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                 reply("Kartu naam nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.namecards("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Kartu naam jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensNamacard, 'gens-namacard')
