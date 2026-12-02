// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (sebelumnya di lib/) ─────────
const feature = (module, exports, require) => {
        // .siapa <sawal> — chunein satu member group secara acak.
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const num = (j) => String(j).split('@')[0].split(':')[0]

        module.exports = {
          name: 'siapa', alias: ['siapayang'], category: 'fun', group: true,
          desc: 'Chunein member group acak ke liye sebuah sawal',
          run: async ({ sock, m, text, prefix, reply, groupMetadata }) => {
            if (!text) return reply(`❓ Misaal: ${prefix}siapa jo paling sering telat`)
            const ids = ((groupMetadata && groupMetadata.participants) || []).map(p => p.jid || p.id).filter(Boolean)
            if (!ids.length) return reply('❌ List member group nahi terbaca.')
            const w = pick(ids)
            await sock.sendMessage(m.chat, { text: `🎯 *${text.trim()}*\n\nJawabannya: @${num(w)}`, mentions: [w] }, { quoted: m })
          },
        }
    }

dioRegister("fun/tanyagrup", feature)

let handler = (m, ctx) => dioRun("fun/tanyagrup", m, ctx)

handler.command = ['siapa', 'siapayang']
handler.hide = ["siapayang"]
handler.help = ["siapa"]
handler.tags = ['fun']
handler.group = true

const __plugin = handler

// satu command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'tanyagrup', { subs: false })
