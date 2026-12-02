// cr: Abdul MD
// .uimode — chunein tampilan bot: rich (kartu RICH HTML asli, tampil automatic) ya text (balasan text biasa)
const uimode = require('../../lib/uimode')
const theme = require('../../lib/theme')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'uimode',
  command: ['uimode', 'modetampilan', 'tampilanbot'],
  category: 'info',
  emoji: '🎛️',
  desc: 'Dekhein / badlein tampilan bot: rich (kartu HTML) ya text',
  usage: 'rich | text',
  run: async ({ args, prefix, reply, isOwner }) => {
    const now = uimode.get()
    const sub = (args[0] || '').toLowerCase()

    if (!sub) {
      return reply(
        panel('MODE TAMPILAN', [
          {
            head: '🎛️ *SAAT INI*',
            lines: [
              `Mode: ${now.toUpperCase()}${uimode.isNative() ? ' (rich HTML asli, tanpa gambar)' : ''}`,
              `Tema kartu: ${theme.rich().emoji} ${theme.rich().name}`
            ]
          },
          {
            head: '📖 *PILIHAN*',
            lines: [
              `${prefix}uimode rich  — sab balasan & menu jadi kartu RICH HTML (tampil automatic, baghair tombol Download karein)`,
              `${prefix}uimode text  — balasan text biasa`,
              `${prefix}tema  — badlein tema warna kartu (bawaan: Koboy Noir)`
            ],
            plain: true
          }
        ])
      )
    }

    if (!isOwner) return reply('Sirf owner jo boleh mengganti mode tampilan.')
    const m = uimode.set(sub)
    if (!m) return reply(`Pilihan nahi dikenal "${sub}". Istemal karein: ${prefix}uimode rich  ya  ${prefix}uimode text`)
    return reply(
      panel('MODE TAMPILAN DIUBAH', [
        { head: '✅ *AKTIF*', lines: [m === 'rich' ? 'RICH — kartu HTML asli, tampil otomatis' : 'TEXT — balasan teks biasa'] },
        { head: '💡 *LANGKAH*', lines: [`Ketik ${prefix}menu ke liye melihat hasilnya`, 'Berlaku langsung, tanpa restart'] }
      ])
    )
  }
}
