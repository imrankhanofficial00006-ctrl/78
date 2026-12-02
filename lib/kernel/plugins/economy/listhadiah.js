// cr: Abdul MD
// ───────── listhadiah ─────────
// Dipecah se plugins/economy/hadiah.js (dulu digabung ke sath feature lain mein satu file)
// Code hadiah (redeem) ke liye limit:
//   .buathadiah <jumlah>  owner bana raha code acak
//   .listhadiah           owner melihat code jo abhi nahi istemal hota hai
//   .redeemcode <code>    user menukar code jadi 10-20 limit
// Data tersimpan di settings RPG bot (settings.hadiah & settings.hadiahkadaluwarsa).

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

function codes(A) {
    const settings = A.botStore().settings
    if (!Array.isArray(settings.hadiah)) settings.hadiah = []
    if (!Array.isArray(settings.hadiahkadaluwarsa)) settings.hadiahkadaluwarsa = []
    return settings
}

const listhadiah = rpgCmd(['listhadiah'], async (A) => {
    const { reply } = A
    const { hadiah } = codes(A)
    if (hadiah.length < 1) return reply('Nahi maujood hai code hadiah')

    let tek = `*乂 LIST CODE HADIAH*\n\nTotal : *${hadiah.length}*\n\n`
    for (const e of hadiah) tek += ` ◦ ${e}\n`
    return reply(tek)
}, { tags: 'economy', desc: 'Dekhein list code hadiah (owner)', owner: true })

// satu command = naam file
export default oneCommand(listhadiah, 'listhadiah')
