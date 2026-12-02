// cr: Abdul MD
// ───────── redeemcode ─────────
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

const redeemcode = rpgCmd(['redeemcode'], async (A) => {
    const { reply, args, sender, XReaction } = A
    await XReaction()

    const code = args[0]
    if (!code) return reply('Codenya')
    if (code !== code.toLowerCase()) return reply('*Code Redeem* wajib huruf kecil sab!')

    const settings = codes(A)
    if (settings.hadiahkadaluwarsa.includes(code)) return reply('*Code* tersebut ho chuka istemal hota hai!')
    const index = settings.hadiah.indexOf(code)
    if (index < 0) return reply('*Code* ghalat hai!')

    settings.hadiahkadaluwarsa.push(code)
    settings.hadiah.splice(index, 1)

    const bonus = A.randomNumber(10, 20)
    const user = A.botUser()
    user.limit = (Number(user.limit) || 0) + bonus
    A.saveBot()

    return reply(`Selamat kepada @${sender.split('@')[0]} 🎉\n\nkamu mendapatkan *${bonus} Limit* se *Code Redeem "${code}"*`)
}, { tags: 'economy', desc: 'Tukar code hadiah jadi limit' })

// satu command = naam file
export default oneCommand(redeemcode, 'redeemcode')
