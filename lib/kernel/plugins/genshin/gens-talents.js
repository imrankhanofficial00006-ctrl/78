// cr: Abdul MD
// ───────── gens-talents ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensTalents = rpgCmd(["gens-talents"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nHarap berikan naam karakter ke liye talash kar raha bakatnya.`);
              try {
                let result = await genshindb.talents(text);
                if (result && result.length > 0) {
                  let response = `*Bakat mila ke liye karakter ${text}:*\n\n`;
                  result.forEach((talent, index) => {
                    response += `*${index + 1}. ${talent.name}*\n`;
                    response += `_${talent.description || "Deskripsi tidak tersedia"}_\n\n`;
                    response += `*Jenis:* ${talent.type || "Data tidak tersedia"}\n`;
                    response += `*Element:* ${talent.element || "Data tidak tersedia"}\n\n`;
                  });
                  reply(response);
                } else {
                 reply(`Bakat ke liye karakter '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                reply(`*Nahi Mila*\n\n*Bakat ke liye karakter '${text}' nahi mila.`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensTalents, 'gens-talents')
