// cr: Abdul MD
// ───────── storyquest ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStoryquest = rpgCmd(["storyquest"], async (A) => {
    const { initRpgUser, sender, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender)
              let user = rpgDb[sender]

              let story = user.story || 0
              let list = [
                '🌄 Kamu terbangun di desa terpencil...',
                '🧙 Seorang penyihir tua memanggilmu untuk misi suci...',
                '🐉 Kamu mendengar rumor tentang naga di gunung utara...',
                '🏰 Sebuah kerajaan membutuhkan pertolonganmu...',
                '☠️ Sebuah makhluk gelap mengintai dunia ini...'
              ]
              let teks = `📜 *STORY QUEST*\n\n${list[story % list.length]}\n\nKetik *nextquest* ke liye aage barhein cerita.`
              return reply(teks)
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdStoryquest, 'storyquest')
