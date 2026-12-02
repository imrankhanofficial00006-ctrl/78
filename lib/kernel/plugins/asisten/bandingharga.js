// cr: Abdul MD
// .bandingharga <qeemat> <jumlah> | <qeemat> <jumlah> | ...  — bandingkan qeemat per satuan, talash karein jo paling hemat
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const spec = {
  name: 'bandingharga', alias: [], category: 'asisten', noLimit: true, cmds: ['bandingharga'],
  desc: 'Bandingkan qeemat per satuan (per 100 gram/ml/pcs) ke liye talash karein jo paling hemat',
  run: async ({ text, prefix, reply }) => {
    const parts = String(text || '').split('|').map(s => s.trim()).filter(Boolean), items = []
    for (const [i, p] of parts.entries()) {
      const [h, j] = p.split(/\s+/), harga = K.parseNominal(h), jml = parseFloat(String(j || '').replace(',', '.'))
      if (!(harga > 0) || !(jml > 0)) return reply(`✕ Item ${i + 1} ("${p}") ghalat hai. Format: <qeemat> <jumlah>`)
      items.push({ no: i + 1, harga, jml, per: harga / jml })
    }
    if (items.length < 2) return reply(`☾ ${B('BANDING HARGA')}\n${prefix}bandingharga 12rb 250 | 20rb 500 | 9rb 100\n_Tiap item: qeemat lalu jumlah (gram/ml/pcs, satuannya zaroori hai sama). Pisahkan ke sath |_`)
    if (items.length > 10) return reply('✕ Maksimal 10 item.')
    const s = [...items].sort((a, b) => a.per - b.per), best = s[0]
    let t = `☾ ${B('BANDING HARGA')}\n\n`
    s.forEach((x, i) => { t += `${i === 0 ? '◆' : '◇'} *Item ${x.no}* — ${K.rupiah(x.harga)} / ${x.jml}\n   ${K.rupiah(x.per * 100)} per 100 satuan${i ? `  (+${((x.per / best.per - 1) * 100).toFixed(1)}%)` : '  — termurah'}\n` })
    return reply(t + `\nPaling hemat: *Item ${best.no}*.`)
  },
}

export default fromSpec(spec)
