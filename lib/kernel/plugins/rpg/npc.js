// cr: Abdul MD
// ───────── npc ─────────
// Dipasang se menu RPG Haimiya (.npc). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["npc"], async (A) => {
    const { text, reply, prefix } = A
    const npcList = {
        penjaga: '⚔️ Penjaga: Dunia ini berbahaya... simpan koinmu di bank!',
        penjual: `🛒 Penjual: Main punya ramuan langka, koshish karein *${prefix}shop*!`,
        tetua: `🧙 Tetua: Dengarkan kisah dunia ye lewat *${prefix}lore* aur kabar terbaru lewat *${prefix}rumor*.`,
        pandai: `🔨 Pandai Besi: Bawa tulang aur kulit, main ajari aap *${prefix}craft*.`,
        nelayan: `🎣 Nelayan: Ikan din ye melimpah, koshish karein *${prefix}fish* lalu *${prefix}cook supikan*.`
    }
    const key = String(text || '').trim().toLowerCase()
    if (!key || !npcList[key]) return reply(`NPC nahi mila. Koshish karein: ${Object.keys(npcList).join(', ')}`)
    return reply(npcList[key])
}, { tags: 'rpg', desc: 'Bicara ke sath NPC' })

// satu command = naam file
export default oneCommand(cmd, 'npc')
