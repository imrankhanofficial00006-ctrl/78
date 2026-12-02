// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * .setvvcmd — ganti/tambah nama perintah pembuka view-once (diadaptasi dari Abdul MD)
 */
const vvstore = require('../../lib/vvstore.cjs')

let handler = async (m, { isCreator, Reply, args, prefix }) => {
    if (!isCreator) return Reply(global.mess.owner)
    const raw = (args[0] || '').toLowerCase().replace(/^[.!#/]/, '')
    const cur = vvstore.vvName()
    if (!raw) {
        return Reply(
            `*VIEW-ONCE COMMAND*\n\nPerintah bawaan: ${vvstore.BUILTIN.map(c => '.' + c).join(' ')}\n` +
            `Naam izafi: ${cur ? '.' + cur : '(belum ada)'}\n\n` +
            `Tabdeel karein: ${prefix}setvvcmd <naam>\nHapus: ${prefix}setvvcmd reset\n\n` +
            `Misaal: ${prefix}setvvcmd save → lalu reply view-once ke sath ${prefix}save`
        )
    }
    if (raw === 'reset' || raw === 'default') {
        vvstore.setVvName('')
        return Reply('✅ Nama tambahan dihapus. Perintah bawaan tetap jalan; nama lama berhenti dikenali setelah bot restart.')
    }
    if (!/^[a-z0-9]{2,20}$/.test(raw)) return Reply('❌ Nama harus 2-20 karakter huruf/angka, tanpa spasi.')
    if (vvstore.BUILTIN.includes(raw)) return Reply(`ℹ️ .${raw} ho chuka termasuk command bawaan.`)

    let live = null
    try { live = require('../../Abdul MD.js').validCommands } catch {}
    if (Array.isArray(live) && live.includes(raw) && raw !== cur) {
        return Reply(`❌ .${raw} ho chuka istemal hota hai feature lain. Chunein naam lain.`)
    }
    vvstore.setVvName(raw)
    if (Array.isArray(live) && !live.includes(raw)) live.push(raw) // langsung on baghair restart
    return Reply(`✅ Command view-once izafi: *.${raw}*\nMessage ko reply karein sekali-dekhein ke sath .${raw}`)
}

handler.command = ['setvvcmd', 'setvv', 'vvcommand']
handler.help = ['setvvcmd <nama>']
handler.tags = ['owner']

module.exports = handler
