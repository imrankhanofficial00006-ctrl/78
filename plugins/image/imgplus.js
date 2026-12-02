// cr: Abdul MD
// Paket tasveer lanjutan: HD, scan dokumen, pas foto, delete karein warna latar, sketsa, kartun, watermark, kartu ucapan
const kit = require('../../lib/kit')
const io = require('../../lib/imgops')

const stamp = () => Date.now().toString(36)
const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })

const specs = {
  hd: { desc: 'Jernihkan & perbesar foto buram (peningkatan lokal, bheja gaya sebagai file kualitas bhara hua)', needs: 'image', heavy: true, run: async (c, m) => {
    const r = await io.hd(m.buffer)
    return { document: r.buffer, mimetype: 'image/jpeg', fileName: `hd-${stamp()}.jpg`, caption: `✅ Foto dipertajam${r.scale > 1 ? ` & diperbesar ${r.scale.toFixed(1)}x` : ''} → ${r.w}×${r.h}px\n\n_Catatan: ye peningkatan lokal (ketajaman, kontras, detail), nahi hai rekonstruksi AI. Foto jo bohat buram nahi sakta hai dipulihkan bhara hua._` }
  } },
  scan: { desc: 'Tabdeel karein foto dokumen/kertas jadi nateeja scan bersih (bayangan hilang, text jelas)', needs: 'image', heavy: true, run: async (c, m) => ({ document: await io.scan(m.buffer, false), mimetype: 'image/jpeg', fileName: `scan-${stamp()}.jpg`, caption: '📄 Nateeja scan. Chahte hain hitam-putih tegas? Istemal karein .scanbw' }) },
  scanbw: { desc: 'Scan dokumen mode hitam-putih tegas (hemat tinta, cocok ke liye text)', needs: 'image', heavy: true, run: async (c, m) => ({ document: await io.scan(m.buffer, true), mimetype: 'image/jpeg', fileName: `scanbw-${stamp()}.jpg`, caption: '📄 Nateeja scan hitam-putih' }) },
  hapuswarna: { desc: 'Delete karein latar/warna jadi transparan (automatic se tepi, ya warna tertentu)', usage: '[warna|auto] [toleransi 5-60]', example: 'putih 20', needs: 'image', heavy: true, run: async (c, m) => {
    const w = (c.args[0] || 'auto').toLowerCase()
    let hex = null
    if (w !== 'auto') {
      hex = io.parseColor(w)
      if (!hex) throw bad('Warna tidak dikenali. Pakai nama (putih, hijau, biru…), hex seperti #00ff00, atau "auto".')
    }
    const tol = kit.numArg(c.args[1], 22, 5, 60)
    return { document: await io.removeColor(m.buffer, hex, tol), mimetype: 'image/png', fileName: `transparan-${stamp()}.png`, caption: `✅ Latar ${hex ? hex : 'otomatis'} delete kiya gaya (toleransi ${tol}%).\nBelum bersih? Naikkan toleransi, misaal: .hapuswarna ${hex || 'auto'} 35` }
  } },
  pasfoto: { desc: 'Banayein pas foto 2x3 / 3x4 / 4x6 + lembar cetak 10x15 cm (300 dpi), latar sakta hai diganti', usage: '[2x3|3x4|4x6] [warna latar]', example: '3x4 merah', needs: 'image', heavy: true, run: async (c, m) => {
    const size = (c.args[0] || '3x4').toLowerCase().replace(/[*×]/g, 'x')
    if (!io.PAS[size]) throw bad('Ukuran tersedia: 2x3, 3x4, 4x6')
    const bg = c.args[1] ? io.parseColor(c.args[1]) : null
    if (c.args[1] && !bg) throw bad('Warna latar tidak dikenali. Contoh: merah, biru, putih, #cc0000')
    const r = await io.pasfoto(m.buffer, size, bg)
    return { documents: [
      { buffer: r.sheet, mime: 'image/jpeg', name: `pasfoto-${size}-lembar.jpg`, caption: `🪪 Pas foto ${size} cm • ${r.copies} lembar mein kertas 10x15 cm (300 dpi, siap cetak)${bg ? `\nLatar: ${bg}` : ''}\n_Pastikan wajah menghadap depan & latar polos agar nateeja rapi._` },
      { buffer: r.single, mime: 'image/jpeg', name: `pasfoto-${size}.jpg`, caption: `Satuan ${r.px[0]}×${r.px[1]}px` }
    ] }
  } },
  sketsa: { desc: 'Tabdeel karein foto jadi sketsa pensil', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.sketch(m.buffer), caption: '✏️ Sketsa pensil' }) },
  kartun: { desc: 'Tabdeel karein foto jadi gaya kartun/ilustrasi', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.cartoon(m.buffer), caption: '🎨 Gaya kartun' }) },
  watermark: { desc: 'Add karein watermark text (pojok/tengah) par tasveer', usage: '<text> [| posisi]', example: 'Toko Saya | kiri-atas', needs: 'image', args: true, heavy: true, run: async (c, m) => {
    const raw = kit.rest(c.body).trim()
    if (!raw) throw bad('Tulis teks watermark.')
    const [t, pos] = raw.split('|').map((s) => s.trim())
    return { document: await io.watermark(m.buffer, t.slice(0, 80), pos || 'kanan-bawah'), mimetype: 'image/png', fileName: `watermark-${stamp()}.png`, caption: '✅ Watermark ditambahkan\nPosisi: kiri-atas, kanan-atas, kiri-bawah, kanan-bawah, tengah, tengah-tengah' }
  } },
  wmtile: { desc: 'Watermark text berulang diagonal (anti-curi, ke liye dokumen/foto produk)', usage: '<teks>', example: 'CONTOH ONLY', needs: 'image', args: true, heavy: true, run: async (c, m) => ({ document: await io.watermarkTile(m.buffer, kit.rest(c.body).trim().slice(0, 40)), mimetype: 'image/png', fileName: `wmtile-${stamp()}.png`, caption: '✅ Watermark diagonal shamil kiya gaya' }) },
  caption: { desc: 'Add karein text caption di atas tasveer (gaya meme/quote modern)', usage: '<teks>', example: 'Senin lagi…', needs: 'image', args: true, heavy: true, run: async (c, m) => ({ image: await io.captionBar(m.buffer, kit.rest(c.body).trim().slice(0, 200)), caption: '' }) },
  textcard: { desc: 'Banayein kartu quote/text bergradien (siap jadi status)', usage: '<text> | [warna1] [warna2]', example: 'Tetap semangat! | pink ungu', args: true, heavy: true, run: async (c) => {
    const [t, cols] = kit.rest(c.body).split('|').map((s) => s.trim())
    if (!t) throw bad('Tulis teksnya.')
    const [a, b] = (cols || '').split(/\s+/).filter(Boolean)
    const c1 = a ? io.parseColor(a) : '#7f00ff'
    const c2 = b ? io.parseColor(b) : '#e100ff'
    if (!c1 || !c2) throw bad('Warna tidak dikenali. Contoh: pink ungu / #ff0080 #7928ca')
    return { image: await io.textCard(t.slice(0, 300), c1, c2), caption: '' }
  } },
  ucapan: { desc: 'Kartu ucapan siap bhejein (ultah, lebaran, natal, tahunbaru, nikah, wisuda, terimakasih, gws, kamyab)', usage: '<jenis> [naam] [| paigham sendiri]', example: 'ultah Budi', args: true, heavy: true, run: async (c) => {
    const kind = (c.args[0] || '').toLowerCase()
    if (!io.THEMES[kind]) throw bad(`Jenis tersedia:\n${Object.keys(io.THEMES).join(', ')}\n\nMisaal: ${c.prefix}ucapan ultah Budi | Semoga makin kamyab!`)
    const tail = kit.rest(c.body).replace(/^\S+\s*/, '')
    const [name, custom] = tail.split('|').map((s) => s.trim())
    return { image: await io.greetingCard(kind, (name || '').slice(0, 40), (custom || '').slice(0, 160)), caption: '' }
  } }
}

delete specs.hd // .hd / .hdr kini se plugins/tools/hd.js (plugin naya)
module.exports = kit.multi({ name: 'imgplus', category: 'image', emoji: '🖼️', desc: 'HD foto, scan dokumen, pas foto, delete karein latar, watermark, kartu ucapan', specs })
