// cr: Abdul MD
// Wiki Wuthering Waves: wuwa-resonator (data lokal di ./data/resonator.json, edit file wo ke liye add kar raha/mengubah data)
// Note: feature .wuwa <karakter> jo purana (plugins/anime/wuwa.js) tetap maujood hai, ye wiki izafi.

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/resonator.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Resonator Wuthering Waves*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Resonator* "${text}" nahi mila.\n\nTersedia:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai beberapa nateeja, chunein ghalat satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• Bintang: ${d.bintang}★\n• Atribut: ${d.atribut}\n• Senjata: ${d.senjata}\n\n${d.info}`)
}
handler.help = ['wuwa-resonator <nama>']
handler.tags = ['wuwa-wiki']
handler.command = ['wuwa-resonator']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['wuwa-wiki']

// satu command = naam file
export default oneCommand(_plugin, 'wuwa-resonator')
