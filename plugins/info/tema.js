// cr: Abdul MD
// .tema — badlein tema tampilan: warna kartu rich aur mode warna
const theme = require('../../lib/theme')
const uimode = require('../../lib/uimode')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'tema',
  command: ['tema', 'theme', 'gayatampilan'],
  category: 'info',
  emoji: '🎨',
  desc: 'Dekhein & badlein tema tampilan bot (rich)',
  usage: 'rich <naam> | warna <tema|category>',
  run: async ({ args, prefix, reply, isOwner }) => {
    const sub = (args[0] || '').toLowerCase()
    const val = args[1]
    const richList = Object.entries(theme.RICH).map(([id, t]) => `${t.emoji} ${id} — ${t.name}${id === theme.richId() ? '  ✅ aktif' : ''}`)

    if (!sub) {
      return reply(
        panel('TEMA TAMPILAN', [
          { head: '🎛️ *MODE SAAT INI*', lines: [`Tampilan: ${uimode.get().toUpperCase()}`, `Warna kartu: ${theme.unify() ? 'ikut tema' : 'per kategori'}`] },
          { head: '🌈 *TEMA RICH (kartu HTML)*', lines: richList, plain: true },
          { head: '📖 *CARA PAKAI*', lines: [`${prefix}tema rich sunset`, `${prefix}tema warna tema  (sab kartu satu warna)`, `${prefix}tema warna category  (warna beda tiap category)`, `${prefix}tema reset`] }
        ])
      )
    }
    if (!isOwner) return reply('Sirf owner jo boleh mengganti tema. Aap tetap sakta hai melihat list ke sath ' + prefix + 'tema')

    if (sub === 'reset') {
      theme.setRich('tinta'); theme.setUnify(true)
      return reply(panel('TEMA DIRESET', [{ head: '✅ *SELESAI*', lines: ['Rich: Tinta (putih dominan, hitam-putih komik)', 'Warna: satu tema'] }]))
    }
    if (sub === 'warna') {
      const v = String(val || '').toLowerCase()
      if (!['tema', 'kategori'].includes(v)) return reply(`Chunein: ${prefix}tema warna tema  ya  ${prefix}tema warna category`)
      theme.setUnify(v === 'tema')
      return reply(panel('WARNA KARTU', [{ head: '✅ *DIUBAH*', lines: [v === 'tema' ? 'Semua kartu rich memakai warna tema' : 'Warna kartu mengikuti kategori fitur'] }, { head: '💡 *LANGKAH*', lines: [`Ketik ${prefix}menu ke liye melihat hasilnya`] }]))
    }
    if (sub === 'rich') {
      const id = theme.setRich(val)
      if (!id) return reply(`Naam nahi dikenal "${val || ''}". Ketik ${prefix}tema ke liye list.`)
      const label = `${theme.RICH[id].emoji} ${theme.RICH[id].name}`
      const hint = uimode.get() !== 'rich' ? `Tema rich tampil waqt ${prefix}uimode rich` : `Ketik ${prefix}menu ke liye melihat hasilnya`
      return reply(panel('TEMA DIUBAH', [{ head: '✅ *AKTIF*', lines: [label] }, { head: '💡 *LANGKAH*', lines: [hint, 'Berlaku langsung, tanpa restart'] }]))
    }
    return reply(`Command nahi dikenal. Ketik ${prefix}tema ke liye madad.`)
  }
}
