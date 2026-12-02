// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * Sistem Ekonomi — Toko
 * .toko / .shop — lihat daftar barang
 * .beli <id> [jumlah] — beli barang
 * .jual <id> [jumlah] — jual barang (60% harga beli)
 * .inventory / .inv / .tas — cek isi tas
 */
'use strict'
const eko = require('../../library/ekonomi')

let handler = async (m, { command, args, prefix, Reply }) => {
    const cmd = String(command).toLowerCase()

    if (cmd === 'toko' || cmd === 'shop') {
        const rows = eko.SHOP.map(s => `> ◦ *${s.id}* — ${s.nama}\n     Rp${eko.fmt(s.harga)} — ${s.desc}`).join('\n')
        return Reply(
            `\`⌜ 🛒 Toko ⌟\`\n\n${rows}\n\n` +
            `Khareedein: ${prefix}khareedein <id> [jumlah]\n` +
            `Bechein: ${prefix}bechein <id> [jumlah]`
        )
    }

    if (cmd === 'inventory' || cmd === 'inv' || cmd === 'tas') {
        const u = eko.getUser(m.sender)
        if (!u.inventory || !u.inventory.length) {
            return Reply(`\`⌜ 🎒 Inventory ⌟\`\n> ◦ Tas aap abhi bhi khali.\n> ◦ Belanja dulu di *${prefix}toko*.`)
        }
        const rows = u.inventory.map(i => `> ◦ ${i.nama} x${i.qty}`).join('\n')
        return Reply(`\`⌜ 🎒 Inventory ⌟\`\n\n${rows}`)
    }

    // khareedein / bechein
    const itemId = String(args[0] || '').toLowerCase()
    const qty = parseInt(args[1], 10) || 1
    if (!itemId) {
        return Reply(`Format: ${prefix}${cmd} <id> [jumlah]\nLihat list id di *${prefix}toko*.`)
    }

    const item = eko.getShopItem(itemId)
    if (!item) {
        return Reply(`Item *${itemId}* nahi maujood hai di toko. Dekhein *${prefix}toko* banayein list id jo valid.`)
    }

    const result = cmd === 'beli' || cmd === 'buy'
        ? eko.buyItem(m.sender, itemId, qty)
        : eko.sellItem(m.sender, itemId, qty)

    if (!result.success) {
        return Reply(`\`⌜ ❌ Nakaam ⌟\`\n> ◦ Info : *${result.message}*`)
    }

    const u = eko.getUser(m.sender)
    return Reply(
        `\`⌜ 🛍️ ${cmd === 'beli' || cmd === 'buy' ? 'Beli' : 'Jual'} ⌟\`\n` +
        `> ◦ Status : *Kamyab*\n` +
        `> ◦ Info   : ${result.message}\n` +
        `> ◦ Balance  : *Rp${eko.fmt(u.money)}*`
    )
}

handler.command = ['toko', 'shop', 'beli', 'buy', 'jual', 'sell', 'inventory', 'inv', 'tas']
handler.help = ['toko', 'beli <id> [jumlah]', 'jual <id> [jumlah]', 'inventory']
handler.tags = ['economy']

module.exports = handler
