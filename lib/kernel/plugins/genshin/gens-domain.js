// cr: Abdul MD
// ───────── gens-domain ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensDomain = rpgCmd(["gens-domain"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} valley of remembrance*\nHarap berikan naam domain.`);
              try {
                let result = await genshindb.domains(text);
                if (result) {
                  let response = `*Domain Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Area:* ${result.area || "Data tidak tersedia"}\n`;
                  response += `*Level:* ${result.level || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply("Domain nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.domains("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Domain jo tersedia:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensDomain, 'gens-domain')
