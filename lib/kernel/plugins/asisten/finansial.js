// cr: Abdul MD
// FINANSIAL: .thr <gaji> <masa kerja mahina>  •  .laba <modal> <bechne ki qeemat>   (PPN ho chuka maujood hai di .ppn milik plugin diskon)
// Number boleh 5k / 250rb / 2jt. Nateeja perkiraan, nahi hai nasihat pajak resmi.
import { B } from '../../lib/core/data.js'
import { asisten as K } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')

const spec = {
  name: 'finansial', as: 'thr', alias: ['thr', 'laba', 'untung', 'labarugi'], category: 'asisten', cmds: ['finansial'], noLimit: true,
  desc: 'Hitung THR (sesuai masa kerja) aur laba/margin penjualan',
  run: async ({ reply, args, prefix, command }) => {
    if (command === 'thr') {
      const g = K.parseNominal(args[0]), mk = Number(args[1])
      if (!Number.isFinite(g) || g <= 0 || !Number.isFinite(mk) || mk < 0) return reply(`Misaal: ${prefix}thr 5jt 8  (gaji 5 juta, masa kerja 8 mahina)`)
      if (mk < 1) return reply('Masa kerja kurang se 1 mahina abhi nahi berhak atas THR.')
      const thr = mk >= 12 ? g : g * mk / 12
      return reply(`${B('THR')}\nGaji + tunjangan tetap : ${rp(g)}\nMasa kerja             : ${mk} mahina\n${mk >= 12 ? 'Masa kerja ≥ 12 bulan → 1× gaji' : `Proporsional → ${mk}/12 × gaji`}\n\nPerkiraan THR : *${rp(thr)}*\n_Rumus umum Permenaker 6/2016; qawaneen perusahaan sakta hai berbeda._`)
    }
    // laba
    const m = K.parseNominal(args[0]), j = K.parseNominal(args[1])
    if (!Number.isFinite(m) || !Number.isFinite(j) || m <= 0 || j < 0) return reply(`Misaal: ${prefix}laba 80rb 100rb  (modal 80 ribu, bechein 100 ribu)\nOpsional jumlah barang: ${prefix}laba 80rb 100rb 50`)
    const qty = Math.max(1, Math.floor(Number(args[2]) || 1)), p = j - m
    return reply(`${B('LABA / RUGI')}\nModal / unit : ${rp(m)}\nJual / unit  : ${rp(j)}\n${p >= 0 ? 'Laba' : 'Rugi'} / unit  : *${rp(Math.abs(p))}*\nMargin       : ${(p / j * 100 || 0).toFixed(1)}% se bechne ki qeemat\nMarkup       : ${(p / m * 100).toFixed(1)}% se modal${qty > 1 ? `\n\nUntuk ${qty} unit:\nModal ${rp(m * qty)} • Omzet ${rp(j * qty)}\n${p >= 0 ? 'Laba' : 'Rugi'} total : *${rp(Math.abs(p) * qty)}*` : ''}`)
  },
}

export default fromSpec(spec)
