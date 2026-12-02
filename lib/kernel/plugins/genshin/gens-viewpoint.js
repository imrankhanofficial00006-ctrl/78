// cr: Abdul MD
// ───────── gens-viewpoint ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensViewpoint = rpgCmd(["gens-viewpoint"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} starfell valley*\nHarap berikan naam pemandangan.`);
              try {
                let result = await genshindb.viewpoints(text);
                if (result) {
                  let response = `*Pemandangan Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                  response += `*Region:* ${result.region || "Data tidak tersedia"}\n`;
                  response += `*Area:* ${result.area || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                 reply("Pemandangan nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.viewpoints("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Pemandangan jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensViewpoint, 'gens-viewpoint')
