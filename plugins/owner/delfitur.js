// cr: Abdul MD
const pm = require('../../lib/pluginmgr')

module.exports = {
  name: 'delfitur',
  command: ['delfitur', 'delplugin', 'hapusfitur'],
  category: 'owner',
  desc: 'Delete karein plugin berdasarkan perintahnya (dicadangkan dulu)',
  usage: '<perintah>',
  owner: true,
  run: async (ctx) => {
    try {
      return await runDel(ctx)
    } catch (e) {
      console.log('[DELFITUR] error:', e && e.stack || e)
      return ctx.reply(`❌ Nakaam delete kar raha feature: ${String(e && e.message || e).slice(0, 200)}`)
    }
  }
}

async function runDel({ args, prefix, plugins, reloadPlugins, reply }) {
  const q = String((args && args[0]) || '').toLowerCase().replace(/^[./!#]/, '')
  if (!q) return reply(`Format: ${prefix}delfitur <command>\nMisaal: ${prefix}delfitur halo`)
  const list = Array.isArray(plugins) ? plugins : []
  const plugin = list.find((p) => pm.commandsOf(p).includes(q) || String(p.name).toLowerCase() === q)
  if (!plugin) return reply(`Nahi maujood hai plugin ke sath command/naam "${q}".\nCek list ke sath ${prefix}menu, lalu istemal karein naam command persis (baghair spasi).`)
  if (!plugin.__file) return reply(`Plugin "${q}" nahi sakta hai delete kiya gaya lewat chat (file asalnya nahi tercatat).`)
  const r = pm.remove({ plugin, reload: reloadPlugins })
  if (r.error) return reply(`❌ ${r.error}`)
  const warn = r.warn ? `\n⚠️ ${r.warn}` : ''
  await reply(`🗑️ Delete kiya gaya: plugins/${r.file}\nCadangan: database/plugin-backup/${r.backup}\nPulihkan ke sath ${prefix}addfitur (bhejein file cadangan).${warn}`)
}
