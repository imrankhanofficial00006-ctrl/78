// cr: Abdul MD
// Wiki Honkai: Star Rail: hsr-relic (data lokal di ./data/relic.json, edit file wo ke liye add kar raha/mengubah data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/relic.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Relic Honkai: Star Rail*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Relic* "${text}" nahi mila.\n\nTersedia:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai beberapa nateeja, chunein ghalat satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}* (${d.tipe})\n\n• 2-set: ${d.bonus2}\n• ${d.tipe === 'Planar' ? 'Efek tambahan' : '4-set'}: ${d.bonus4}`)
}
handler.help = ['hsr-relic <nama>']
handler.tags = ['honkai-starrail']
handler.command = ['hsr-relic']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['honkai-starrail']

// satu command = naam file
export default oneCommand(_plugin, 'hsr-relic')
