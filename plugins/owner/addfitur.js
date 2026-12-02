// cr: Abdul MD
const pm = require('../../lib/pluginmgr')
const { getMedia, getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'addfitur',
  command: ['addfitur', 'addplugin', 'pasangfitur'],
  category: 'owner',
  desc: 'Pasang/badlein plugin langsung se WhatsApp (baghair restart)',
  usage: '[category/]<naam> [-f]  + kode (tempel / reply / bhejein file .js)',
  owner: true,
  run: async (ctx) => {
    try {
      return await runAdd(ctx)
    } catch (e) {
      console.log('[ADDFITUR] error:', e && e.stack || e)
      return ctx.reply(`❌ Nakaam memasang feature: ${String(e && e.message || e).slice(0, 200)}`)
    }
  }
}

async function runAdd({ sock, msg, body, args, prefix, plugins, reloadPlugins, reply }) {
  {
    if ((args[0] || '').toLowerCase() === 'template') return reply(`*TEMPLATE PLUGIN*\n\n\`\`\`${pm.TEMPLATE}\`\`\`\n\nSimpan sebagai file lalu bhejein: ${prefix}addfitur naam`)

    const force = args.includes('-f')
    const words = args.filter((a) => a !== '-f')
    const spec = words[0] || ''
    if (!spec) {
      return reply(
        `*PASANG Feature*\n\n1) Tempel kode baad command:\n${prefix}addfitur tools/halo\n<kode plugin>\n\n2) Paigham ko reply karein berisi kode / bhejein file .js ke sath caption:\n${prefix}addfitur tools/halo\n\n• Baghair category → mengikuti field category di kode\n• Timpa jo ho chuka maujood hai: tambahkan -f\n• Contoh kerangka: ${prefix}addfitur template\n• Delete karein: ${prefix}delfitur <command> • Ambil file: ${prefix}getfitur <command> • Muat ulang sab: ${prefix}reloadfitur\n\n⚠️ Plugin berjalan ke sath akses bhara hua ke server. Pasang sirf kode jo aap percaya.`
      )
    }
    const [maybeCat, maybeName] = spec.includes('/') ? spec.split('/') : [null, spec]
    const name = (maybeName || '').replace(/\.js$/i, '')
    const category = maybeCat || null
    if (category && !pm.validName(category)) return reply('Naam category ghalat hai.')

    // sumber kode: file .js > paigham jo di-reply > text baad baris pertama command
    let raw = ''
    const doc = await getMedia(sock, msg, ['documentMessage']).catch(() => null)
    if (doc) raw = doc.buffer.toString('utf8')
    if (!raw) raw = getQuotedText(msg)
    if (!raw) {
      const nl = String(body || '').indexOf('\n')
      if (nl !== -1) raw = body.slice(nl + 1)
    }
    if (!raw.trim()) return reply(`Kode nahi mila. Tempel kode di baris baad command, reply paigham berisi kode, ya bhejein file .js.\nContoh kerangka: ${prefix}addfitur template`)

    const r = pm.install({ code: pm.cleanCode(raw), category, name, force, current: plugins, reload: reloadPlugins })
    if (r.error) return reply(`❌ ${r.error}`)

    await reply(
      [
        `✅ *Feature ${r.overwritten ? 'diganti' : 'terpasang'}!*`,
        '',
        `▬ *File:* plugins/${r.cat}/${r.name}.js`,
        `▬ *Command:* ${r.cmds.map((c) => prefix + c).join(', ')}`,
        r.plugin.desc && `▬ *Tafseel:* ${r.plugin.desc}`,
        r.backup && `▬ *Cadangan purana:* database/plugin-backup/${r.backup}`,
        '',
        'Langsung aktif, tidak perlu restart.'
      ].filter(Boolean).join('\n')
    )
  }
}
