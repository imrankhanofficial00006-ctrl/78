// cr: Abdul MD
// ───────── party ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdParty = rpgCmd(["party"], async (A) => {
    const { initRpgUser, sender, pushname, text, rpgDb, reply, m } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              global.partyList = global.partyList || {}

              if (!text) {
                let party = global.partyList[sender] || []
                let daftar = party.map((id, i) => `${i + 1}. ${rpgDb[id]?.name || 'Tidak dikenal'}`).join('\n') || 'Belum ada anggota.'
                reply(`👥 *PARTY-MU:*\n${daftar}`)
                break
              }

              if (m.quoted) {
                let target = m.quoted.sender
                initRpgUser(target)
                global.partyList[sender] ||= []
                if (!global.partyList[sender].includes(target)) {
                  global.partyList[sender].push(target)
                  reply(`✅ ${rpgDb[target].name} telah shamil kiya gaya ke party-mu.`)
                } else {
                  reply(`⚠️ Player ho chuka maujood hai di party.`)
                }
                break
              }

              reply(`reply ke player jo chahte hain aap ajak ke party.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdParty, 'party')
