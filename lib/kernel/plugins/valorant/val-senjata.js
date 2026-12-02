// cr: Abdul MD
// Wiki Valorant: val-senjata (data lokal di ./data/senjata.json, edit file wo ke liye add kar raha/mengubah data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/senjata.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Senjata Valorant*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Senjata* "${text}" nahi mila.\n\nTersedia:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai beberapa nateeja, chunein ghalat satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• Category: ${d.kategori}\n• Qeemat: ${d.harga} kredit\n\n${d.info}`)
}
handler.help = ['val-senjata <nama>']
handler.tags = ['valorant']
handler.command = ['val-senjata']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['valorant']

// satu command = naam file
export default oneCommand(_plugin, 'val-senjata')
