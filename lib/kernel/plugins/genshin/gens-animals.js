// cr: Abdul MD
// ───────── gens-animals ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensAnimals = rpgCmd(["gens-animals"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} shiba*\nHarap berikan naam hewan.`);
              try {
                let animal = await genshindb.animals(text);
                if (animal) {
                  let response = `*Hewan Mila: ${animal.name}*\n\n`;
                  response += `"${animal.description}"\n\n`;
                  response += `*Category:* ${animal.category || ""}\n`;
                  response += `*Jenis Hitungan:* ${animal.counttype || ""}\n`;
                  response += `_${animal.sortorder ? `Urutan Sortir: ${animal.sortorder}` : ""}_`;
                  reply(response);
                } else {
                  reply("Hewan nahi mila.");
                }
              } catch (error) {
                console.error(error);
                try {
                  let animalCategories = await genshindb.animals(text, {
                    matchCategories: true
                  });
                  reply(`*Category Hewan ${text} :*\n\n- ${animalCategories.join("\n- ")}`);
                } catch (error) {
                  console.error(error);
                  let allAnimalNames = await genshindb.animals("names", {
                    matchCategories: true
                  });
                  reply(`*Nahi Mila*\n\n*Hewan jo tersedia:* ${allAnimalNames.join(", ")}`);
                }
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensAnimals, 'gens-animals')
