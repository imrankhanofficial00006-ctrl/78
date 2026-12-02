// cr: Abdul MD
// .pilihgc — chunein group tujuan ke liye sab jpm / swgc / bcgc (disimpan permanen sampai di-reset)
const gcsel = require('../../lib/gcselect')

module.exports = {
  name: 'pilihgc',
  command: ['pilihgc', 'targetgc', 'setgctarget', 'listgcnomor'],
  category: 'owner',
  emoji: '🎯',
  desc: 'Chunein group tujuan jpm/swgc/bcgc (owner)',
  usage: '[number | naam:kata | all | reset]',
  owner: true,
  run: async ({ sock, sender, text, prefix, command, reply }) => {
    const { fetchGroupsSafe } = require('../../lib/ext/src/lib/jpmHelper.js')
    const groups = await fetchGroupsSafe(sock)
    const list = gcsel.sortedList(groups)
    if (!list.length) return reply('Bot abhi nahi bergabung ke group mana pun.')
    const arg = String(text || '').trim()
    const saved = gcsel.getSaved(sender)

    if (/^(reset|hapus|clear|all|semua)$/i.test(arg)) {
      gcsel.setSaved(sender, null)
      return reply('✅ Pilihan delete kiya gaya. jpm/swgc/bcgc wapis ke Sab group.')
    }
    if (!arg || /^(\?|list|daftar)$/i.test(arg)) {
      return reply(
        `🎯 *Target group* — ${saved && saved.length ? `${saved.length} grup dipilih` : 'sab group'}\n\n${gcsel.formatList(list, saved)}\n\n` +
        `Atur: ${prefix}${command} 1,3,5-8\n${prefix}${command} naam:promo\nHapus: ${prefix}${command} reset\n\n_Sekali istemal karein: tambahkan -gc 1,3 di akhir command jpm/swgc._`
      )
    }
    const r = gcsel.resolve(groups, arg)
    if (r.error) return reply(`❌ ${r.error}`)
    if (r.all) { gcsel.setSaved(sender, null); return reply('✅ Target: sab group.') }
    gcsel.setSaved(sender, r.ids)
    const names = r.ids.map((id) => list.find((g) => g.id === id)?.name).filter(Boolean)
    return reply(`✅ Target disimpan: ${r.ids.length} group\n\n${names.slice(0, 30).map((n, i) => `${i + 1}. ${n}`).join('\n')}${names.length > 30 ? `\n…dan ${names.length - 30} lainnya` : ''}\n\nSemua jpm/swgc/bcgc abhi sirf ke group ye. Delete karein: ${prefix}${command} reset`)
  }
}
