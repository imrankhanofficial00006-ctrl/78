// cr: Abdul MD
// .lembur <gaji sebulan> <ghanta> [kerja|libur5|libur6]  hitung upah lembur (Kepmenaker 102/2004: upah sejam = 1/173 upah sebulan)
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
// tiap segmen: [limit ghanta kumulatif, pengali]. Din kerja: ghanta 1 = 1,5×, ghanta 2+ = 2×.
// Din libur (5 din kerja/hafta): 8 ghanta pertama 2×, ghanta ke-9 3×, ke-10 dst 4×. Din libur (6 din kerja/hafta): 7 ghanta pertama 2×, ghanta ke-8 3×, ke-9 dst 4×.
const MODE = {
  kerja:  { nama: 'Hari kerja biasa', seg: [[1, 1.5], [Infinity, 2]] },
  libur5: { nama: 'Hari libur (sistem 5 hari kerja)', seg: [[8, 2], [9, 3], [Infinity, 4]] },
  libur6: { nama: 'Hari libur (sistem 6 hari kerja)', seg: [[7, 2], [8, 3], [Infinity, 4]] },
}
const ALIAS = { biasa: 'kerja', hk: 'kerja', libur: 'libur5', libur5hk: 'libur5', libur6hk: 'libur6', '5hk': 'libur5', '6hk': 'libur6' }
const num = (n) => String(Math.round(n * 100) / 100).replace('.', ',')
function hitung(gaji, jam, modeKey) {
  const upahJam = gaji / 173, rows = []; let from = 0, total = 0
  for (const [lim, mult] of MODE[modeKey].seg) {
    if (from >= jam) break
    const h = Math.min(jam, lim) - from; if (h <= 0) { from = lim; continue }
    const nominal = h * mult * upahJam; rows.push({ h, mult, nominal }); total += nominal; from = lim
  }
  return { upahJam, rows, total }
}
const spec = {
  name: 'lembur', alias: [], category: 'asisten', noLimit: true, cmds: ['lembur'],
  desc: 'Hitung upah lembur: din kerja ya din libur (5/6 din kerja), rumus 1/173 upah sebulan',
  hitung, MODE,
  run: async ({ args, prefix, reply }) => {
    const p = prefix + 'lembur', a = args.map(x => String(x).toLowerCase()); let modeKey = 'kerja'
    const rest = a.filter(x => { const k = ALIAS[x] || x; if (MODE[k]) { modeKey = k; return false } return true })
    const gaji = K.parseNominal(rest[0]), jam = parseFloat(String(rest[1] || '').replace(',', '.'))
    if (!(gaji > 0) || !(jam > 0)) return reply(`${B('UPAH LEMBUR')}\nFormat: ${p} <upah sebulan> <ghanta lembur> [kerja|libur5|libur6]\nMisaal: ${p} 5jt 3\n        ${p} 6,5jt 10 libur5\n_Upah sebulan = gaji pokok + tunjangan tetap. Baghair mode = din kerja biasa._`)
    if (jam > 24) return reply('Ghanta lembur nahi dakhil hon akal (maksimal 24 ghanta mein sehari).')
    const r = hitung(gaji, jam, modeKey)
    let t = `☾ ${B('UPAH LEMBUR')}\n${MODE[modeKey].nama}\n\n${B('Upah sebulan')} : ${K.rupiah(gaji)}\n${B('Upah sejam')}   : ${K.rupiah(r.upahJam)} (1/173)\n${B('Lembur')}       : ${num(jam)} ghanta\n\n`
    for (const x of r.rows) t += `• ${num(x.h)} ghanta × ${num(x.mult)} = ${K.rupiah(x.nominal)}\n`
    t += `\n${B('Total lembur')} : *${K.rupiah(r.total)}*\n\n_Acuan: Kepmenaker 102/2004, dipertahankan PP 35/2021 (maks. 4 ghanta/din aur 18 ghanta/hafta). Perjanjian kerja ya qawaneen perusahaan sakta hai memberi tarif zyada tinggi; nateeja ye perkiraan, nahi hai keputusan hukum._`
    return reply(t)
  },
}

export default fromSpec(spec)
