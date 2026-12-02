// cr: Abdul MD
// ───────── trade ─────────
// Dipecah se plugins/rpg/ekonomi.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTrade = rpgCmd(["trade"], async (A) => {
    const { initRpgUser, sender, pushname, m, reply, rpgDb, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!m.quoted) {
                reply(`reply paigham target trade.\nFormat: *trade itemnamanya* ya *trade 500* (koin)`)
                break
              }

              let targetId = m.quoted.sender
              initRpgUser(targetId)
              let user = rpgDb[sender]
              let target = rpgDb[targetId]

              if (!text) {
                reply(`Ketik item ya jumlah koin jo chahte hain aap bhejein.`)
                break
              }

              let jumlah = parseInt(text)
              if (!isNaN(jumlah)) {
                if (user.coin < jumlah) {
                  reply(`Uangmu nahi cukup!`)
                  break
                }
                user.coin -= jumlah
                target.coin += jumlah
                saveRpg()
                reply(`✅ Aap bhej raha ${jumlah} 💰 ke ${target.name}`)
              } else {
                let idx = user.inv.findIndex(i => i === text)
                if (idx === -1) {
                  reply(`Aap nahi punya item *${text}*`)
                  break
                }
                user.inv.splice(idx, 1)
                target.inv.push(text)
                saveRpg()
                reply(`🎁 Aap memberikan *${text}* ke ${target.name}`)
              }

              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdTrade, 'trade')
