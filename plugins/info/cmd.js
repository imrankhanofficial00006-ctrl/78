// cr: Abdul MD
// .cmd <command>  → detail command | .carifitur <kata> → talash karein command
const ui = require('../../lib/ui')
const { catIcon } = require('../../lib/menuicons')
const { panel } = require('../../lib/uitext')

const names = (p) => [].concat(p.command).map(String)

function score(p, q) {
  const n = names(p).map((x) => x.toLowerCase())
  const desc = String(p.desc || '').toLowerCase()
  let s = 0
  if (n.includes(q)) s += 100
  else if (n.some((x) => x.startsWith(q))) s += 60
  else if (n.some((x) => x.includes(q))) s += 40
  if (desc.includes(q)) s += 20
  if (String(p.category || '').toLowerCase() === q) s += 10
  return s
}

module.exports = {
  name: 'cmd',
  command: ['cmd', 'cekcmd', 'carifitur', 'caricmd'],
  category: 'info',
  emoji: '🔎',
  desc: 'Dekhein detail command ya talash karein command',
  usage: '<command>  |  carifitur <kata>',
  run: async ({ command, args, plugins, prefix, isOwner, reply }) => {
    const visible = plugins.filter((p) => !p.owner || isOwner)
    const searching = command === 'carifitur' || command === 'caricmd'
    const q = args.join(' ').toLowerCase().replace(new RegExp(`^\\${prefix}`), '').trim()

    if (!q) {
      return reply(
        panel('CARI PERINTAH', [{ head: '📖 *CARA PAKAI*', lines: [`${prefix}cmd <command> → detail & cara istemal karein`, `${prefix}carifitur <kata> → talash karein command`, `Misaal: ${prefix}cmd play`, `Misaal: ${prefix}carifitur sticker`] }])
      )
    }

    // ---- talash
    const search = () =>
      visible
        .map((p) => [p, score(p, q)])
        .filter(([, s]) => s > 0)
        .sort((a, b) => b[1] - a[1] || names(a[0])[0].localeCompare(names(b[0])[0]))
        .map(([p]) => p)

    if (searching) {
      const found = search()
      if (!found.length) return reply(`Nahi maujood hai command jo cocok ke sath "${q}". Koshish karein kata lain, ya dekhein ${prefix}allmenu.`)
      const shown = found.slice(0, 15)
      return reply(
        panel(
          'HASIL PENCARIAN',
          [
            {
              head: `🔎 *"${q}"* • ${found.length} cocok`,
              lines: shown.map((p) => `${prefix}${names(p)[0]}${p.desc ? ` — ${p.desc}` : ''}`)
            }
          ],
          { tip: `💡 Detail lengkap: ${prefix}cmd <command>${found.length > shown.length ? `  (${found.length - shown.length} lainnya tidak ditampilkan)` : ''}` }
        )
      )
    }

    // ---- detail satu command
    const word = q.split(/\s+/)[0]
    const p = visible.find((x) => names(x).some((n) => n.toLowerCase() === word))
    if (!p) {
      const sim = search().slice(0, 5)
      return reply(
        `Command "${word}" nahi mila.` +
          (sim.length ? `\n\nMungkin maksud aap:\n${sim.map((x) => `• ${prefix}${names(x)[0]}`).join('\n')}` : `\n\nCoba ${prefix}carifitur <kata>.`)
      )
    }
    const [main, ...alias] = names(p)
    const cat = p.category || 'lainnya'
    const syarat = [p.owner && 'Khusus owner', (p.group || p.admin || p.botAdmin) && 'Hanya di grup', p.admin && 'Harus admin grup', p.botAdmin && 'Bot harus jadi admin'].filter(Boolean)
    await reply(
      panel(
        'DETAIL PERINTAH',
        [
          {
            head: `${p.emoji || catIcon(cat)} *${prefix}${main.toUpperCase()}*`,
            lines: [`Category : ${catIcon(cat)} ${ui.labelOf(cat)}`, p.desc && `Fungsi : ${p.desc}`, alias.length && `Alias : ${alias.map((a) => prefix + a).join(', ')}`, `Istemal karein : ${prefix}${main}${p.usage ? ` ${p.usage}` : ''}`, syarat.length && `Syarat : ${syarat.join(' • ')}`].filter(Boolean)
          }
        ],
        { tip: `💡 Dekhein category: ${prefix}menu ${cat}` }
      )
    )
  }
}
