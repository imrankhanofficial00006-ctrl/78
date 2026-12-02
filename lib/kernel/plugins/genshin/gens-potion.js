// cr: Abdul MD
// ───────── gens-potion ─────────
// Dipecah se plugins/game/genshin.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensPotion = rpgCmd(["gens-potion"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Modul *genshin-db* abhi nahi terpasang. Jalankan: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} squirrel fish*\nHarap berikan naam ramuan ya makanan.`)
              try {
                let result = await genshindb.foods(text);
                if (result) {
                  let response = `*Ramuan ya Makanan Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                  response += `*Efek:* ${result.effect || "Data tidak tersedia"}`;
                  reply(response);
                } else {
                  reply(`Ramuan ya makanan '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                try {
                  let availableFoods = await genshindb.foods("names", {
                    matchCategories: true
                  });
                  reply(`*List ${text} foods :*\n\n- ${availableFoods.join("\n- ")}`);
                } catch (error) {
                  console.error(error);
                  let availableFoods = await genshindb.foods("names", {
                    matchCategories: true
                  });
                  reply(`*Not Found*\n\n*Available foods is :*\n${availableFoods.join(", ")}`);
                }
              }
            };
            break
    }
}, { tags: 'genshin' })

// satu command = naam file
export default oneCommand(cmdGensPotion, 'gens-potion')
