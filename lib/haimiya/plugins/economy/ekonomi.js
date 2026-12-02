// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * Sistem Ekonomi — Menu
 * .ekonomi / .eco — daftar command ekonomi yang tersedia
 */
'use strict'

let handler = async (m, { Reply, prefix }) => {
    const p = prefix || '.'
    const text =
        `\`⌜ 💰 Sistem Ekonomi ⌟\`\n\n` +
        `> ◦ ${p}balance — check karein balance cash & bank\n` +
        `> ◦ ${p}daily — klaim bonus harian\n` +
        `> ◦ ${p}weekly — klaim bonus mingguan\n` +
        `> ◦ ${p}monthly — klaim bonus bulanan\n` +
        `> ◦ ${p}kerja — kerja banayein sakta hai cash\n` +
        `> ◦ ${p}tabung <jumlah> — save karein cash ke bank\n` +
        `> ◦ ${p}tarik <jumlah> — ambil balance se bank\n` +
        `> ◦ ${p}transfer <@tag/number> <jumlah> — bhejein cash ke user lain\n` +
        `> ◦ ${p}toko — dekhein list barang di toko\n` +
        `> ◦ ${p}khareedein <id> [jumlah] — khareedein barang\n` +
        `> ◦ ${p}bechein <id> [jumlah] — bechein barang (60% qeemat khareedein)\n` +
        `> ◦ ${p}inventory — check karein isi tas/inventory\n` +
        `> ◦ ${p}kaya — leaderboard shakhs terkaya\n` +
        `> ◦ ${p}riwayat — riwayat transaksi 10 terakhir`
    return Reply(text)
}

handler.command = ['ekonomi', 'eco', 'menuekonomi']
handler.help = ['ekonomi']
handler.tags = ['economy']

module.exports = handler
