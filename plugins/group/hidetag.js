// cr: Abdul MD
module.exports = {
  name: 'hidetag',
  command: ['hidetag', 'h'],
  category: 'group',
  desc: 'Tag sab member baghair menampilkan list',
  usage: '<pesan>',
  admin: true,
  run: async ({ sock, from, text, prefix, groupMetadata, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}hidetag halo sab`)
    const ids = groupMetadata.participants.map((p) => p.id)
    await sock.sendMessage(from, { text, mentions: ids })
  }
}
