// cr: Abdul MD
// Settings group praktis: paigham sementara, key info group, siapa jo boleh add kar raha member
const { panel } = require('../../lib/uitext')

const EPHEMERAL = { off: 0, '24j': 86400, '1d': 86400, '1h': 86400, '7h': 604800, '7d': 604800, '90h': 7776000, '90d': 7776000 }

module.exports = {
  name: 'gcsetting',
  command: ['pesansementara', 'kunciinfo', 'addmode'],
  category: 'group',
  emoji: '⚙️',
  desc: 'Paigham temporary, key info group, aur izin add kar raha member',
  usage: '24j|7h|90h|off  •  kunciinfo on|off  •  addmode admin|sab',
  group: true,
  admin: true,
  botAdmin: true,
  run: async ({ sock, from, command, args, prefix, reply }) => {
    const v = (args[0] || '').toLowerCase()

    if (command === 'pesansementara') {
      if (!(v in EPHEMERAL)) return reply(panel('PESAN SEMENTARA', [{ head: '📖 *PILIHAN*', lines: [`${prefix}pesansementara 24j  → hilang 24 ghanta`, `${prefix}pesansementara 7h  → hilang 7 din`, `${prefix}pesansementara 90h  → hilang 90 din`, `${prefix}pesansementara off  → band karein`] }]))
      await sock.groupToggleEphemeral(from, EPHEMERAL[v])
      return reply(v === 'off' ? 'Pesan sementara dimatikan.' : `Paigham sementara on: paigham naya hilang baad ${v === '24j' || v === '1d' || v === '1h' ? '24 jam' : v.startsWith('7') ? '7 hari' : '90 hari'}.`)
    }

    if (command === 'kunciinfo') {
      if (!['on', 'off'].includes(v)) return reply(`${prefix}kunciinfo on  → sirf admin jo boleh tabdeel karein naam, foto, & tafseel group\n${prefix}kunciinfo off → sab member boleh`)
      await sock.groupSettingUpdate(from, v === 'on' ? 'locked' : 'unlocked')
      return reply(v === 'on' ? '🔒 Info grup dikunci: hanya admin yang bisa mengubah nama, foto, dan deskripsi.' : '🔓 Info grup dibuka: semua member boleh mengubahnya.')
    }

    // addmode
    const mode = { admin: 'admin_add', semua: 'all_member_add', all: 'all_member_add', member: 'all_member_add' }[v]
    if (!mode) return reply(`${prefix}addmode admin  → sirf admin jo sakta hai add kar raha member\n${prefix}addmode sab → sab member sakta hai add kar raha`)
    await sock.groupMemberAddMode(from, mode)
    await reply(mode === 'admin_add' ? 'Sekarang hanya admin yang bisa menambah member.' : 'Sekarang semua member bisa menambah member.')
  }
}
