// cr: Abdul MD
// .feature  -> status sab feature izafi. Diatur lewat tombol di .setfitur. Sirf owner ke liye hai.
import { statusFitur, startFitur } from '../../lib/engine/features.js'

startFitur()

let handler = async (m, { reply, prefix }) => {
    return reply(`⚙️ *STATUS Feature*\n\n${statusFitur()}\n\nAtur lewat tombol: *${prefix || '.'}setfitur*\nAuto backup: *${prefix || '.'}setbackup*`)
}

handler.help = ['fitur']
handler.tags = ['owner']
handler.command = ['fitur']
handler.owner = true

export default handler
