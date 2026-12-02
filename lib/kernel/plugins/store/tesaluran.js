// cr: Abdul MD
import { storeReply, channelJid, notifyChannel, channelReason, makeReceipt, rp, wib } from '../../lib/store/merchant.js'

let handler = async (m, { sock, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
    const jid = channelJid()
    if (!jid) return reply('donateChannel di global.merchantGw (config.js) kosong atau formatnya salah.\nIsi dengan ID saluran, contoh: 120363xxxxxxxxxxxx@newsletter')

    const now = Date.now()
    const don = { id: 'DON-TEST', price: 1000, unique: 0, total: 1000, buyer: m.sender, name: m.pushName || 'Tes', note: 'tes notif saluran', paidAt: now }
    const image = await makeReceipt('donate', don, { via: 'gopay-auto', forChannel: true })
    const ok = await notifyChannel(
        `💝 *DONASI Dakhil hon (TES)*\n\n💳 ${rp(don.total)}\n👤 ${don.name}\n🧾 ${don.id}\n🕐 ${wib(now)} WIB\n💬 ${don.note}\n\nIni sirf contoh notif.`,
        image
    )
    if (ok) return reply(`✅ Terkirim ke saluran ${jid}${image ? ' (dengan struk)' : ' (struk gagal dibuat, teks saja)'}.\nKalau nahi muncul di saluran, check karein dobara ID saluran di config.js.`)
    return reply(`❌ Nahi terkirim ke ${jid}.\nAlasan: ${channelReason() || 'tidak diketahui (lihat log bot, cari [donate])'}\n\nPastikan number bot (${global.nomorbot || '-'}) hai admin/owner saluran wo.`)
}

handler.command = ['tesaluran']
handler.tags = ['store']
handler.help = ['tesaluran']
handler.owner = true

export default handler
