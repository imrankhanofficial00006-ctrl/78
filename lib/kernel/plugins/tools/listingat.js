// cr: Abdul MD
// List pengingat on milikmu. Banayein pengingat lewat .ingatkan, delete karein lewat .delingat
import { listReminders, userOf, formatRemaining } from '../../lib/core/data.js'
import { formatWib } from '../../lib/core/system.js'

const mine = (r, sender) => userOf(r.sender) === userOf(sender)

let handler = async (m, { prefix, sender, reply }) => {
    const rows = listReminders().filter(r => mine(r, sender)).sort((a, b) => a.due - b.due)
    if (!rows.length) return reply('Aap abhi nahi punya pengingat on.')
    return reply(
        `*▢ PENGINGATMU* (${rows.length})\n\n` +
        rows.map((r, i) => `${i + 1}. ${r.text.slice(0, 80)}\n   ⏰ ${formatWib(r.due)} (${formatRemaining(r.due)} dobara)`).join('\n') +
        `\n\nHapus: ${prefix}delingat <number | all>`
    )
}

handler.command = ['listingat']
handler.help = ['listingat']
handler.tags = ['tools']

export default handler
