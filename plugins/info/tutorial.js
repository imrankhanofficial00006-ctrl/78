// cr: Abdul MD
module.exports = {
  name: 'tutorial', command: ['faq', 'carapakai'], category: 'info', emoji: '🎓', desc: 'Panduan singkat memakai bot', usage: '',
  run: async ({ prefix, reply }) => reply([
    '🎓 *PANDUAN SINGKAT*', '',
    '*1. Lihat fitur*', `➥ ${prefix}menu → list category`, `➥ ${prefix}allmenu → sab command`, `➥ ${prefix}carifitur <kata> → talash karein command`, `➥ ${prefix}cmd <command> → detail & contoh`, '',
    '*2. Main & kumpulkan uang*', `➥ ${prefix}daily • ${prefix}hourly • ${prefix}weekly • ${prefix}work`, `➥ ${prefix}profile → level, balance, rank`, '',
    '*3. Unduh media*', `➥ ${prefix}play <unwan> • ${prefix}tiktok <link> • ${prefix}ig <link>`, '',
    '*4. Tombol tidak jalan?*', '➥ Balas pesan bot dengan angka/kata pada tombol', '',
    '*5. Ganti tampilan*', `➥ ${prefix}setmenu (tipe menu, owner)`
  ].join('\n'))
}
