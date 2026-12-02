// cr: Abdul MD
// .chcreate / .chname / .chdesc / .chpp — banayein & kelola saluran
const ch = require('../../lib/channels')
const { getMedia } = require('../../lib/utils')

module.exports = {
  name: 'chmanage',
  command: ['chcreate', 'buatch', 'chname', 'chdesc', 'chpp'],
  category: 'channel',
  emoji: '🛠️',
  desc: 'Banayein saluran naya, tabdeel karein naam/tafseel/Photo saluran',
  usage: 'chcreate <naam> | <tafseel>  •  chname <naam>  •  chdesc <text>  •  chpp (reply foto)',
  owner: true,
  run: async ({ sock, msg, command, body, prefix, reply }) => {
    const raw = String(body || '').replace(/^\S+\s*/, '')
    try {
      if (command === 'chcreate' || command === 'buatch') {
        ch.need(sock, 'newsletterCreate')
        const [name, ...d] = raw.split('|')
        const desc = d.join('|').trim()
        if (!name.trim()) return reply(`Format: ${prefix}chcreate <naam saluran> | <tafseel>\nMisaal: ${prefix}chcreate Info Abdul MD | Pembaruan feature bot`)
        if (name.trim().length > 100) return reply('Naam saluran maksimal 100 karakter.')
        const md = ch.normalize(await sock.newsletterCreate(name.trim(), desc || undefined))
        if (!md.id) throw new ch.ChannelError('Saluran dibuat, tetapi WhatsApp tidak mengembalikan datanya. Cek di aplikasi.')
        ch.setCurrent({ id: md.id, name: md.name || name.trim(), role: md.role || 'OWNER' })
        return reply(`✅ Saluran banaya gaya: *${md.name || name.trim()}*\n🆔 ${md.id}${md.invite ? `\n🔗 ${ch.link(md.invite)}` : ''}\nSudah dijadikan saluran bawaan (${prefix}swch, ${prefix}playch).`)
      }

      const t = await ch.pickTarget(sock, raw)
      ch.assertCanPost(t)

      if (command === 'chname') {
        ch.need(sock, 'newsletterUpdateName')
        if (!t.rest) return reply(`Isi naam naya.\nMisaal: ${prefix}chname Info Abdul MD`)
        if (t.rest.length > 100) return reply('Naam saluran maksimal 100 karakter.')
        await sock.newsletterUpdateName(t.id, t.rest)
        if (ch.getCurrent()?.id === t.id) ch.setCurrent({ ...ch.getCurrent(), name: t.rest })
        return reply(`✅ Naam saluran tabdeel kiya gaya menjadi *${t.rest}*.`)
      }
      if (command === 'chdesc') {
        ch.need(sock, 'newsletterUpdateDescription')
        if (!t.rest) return reply(`Isi tafseel naya.\nMisaal: ${prefix}chdesc Pembaruan feature bot`)
        if (t.rest.length > 500) return reply('Tafseel maksimal 500 karakter.')
        await sock.newsletterUpdateDescription(t.id, t.rest)
        return reply(`✅ Tafseel saluran *${t.name}* diperbarui.`)
      }
      // chpp
      ch.need(sock, 'newsletterUpdatePicture')
      const media = await getMedia(sock, msg, ['imageMessage'])
      if (!media) return reply(`Bhejein ya reply karein sebuah tasveer ke sath ${prefix}chpp.`)
      await sock.newsletterUpdatePicture(t.id, media.buffer)
      return reply(`✅ Foto saluran *${t.name}* diperbarui.`)
    } catch (err) {
      console.log(`[CH] ${command}:`, err.message)
      await reply(`❌ ${ch.explain(err)}`)
    }
  }
}
