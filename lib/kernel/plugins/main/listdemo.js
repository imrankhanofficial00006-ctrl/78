// cr: Abdul MD
// .list — menu interaktif: tasveer + single_select + sab tipe tombol
import { isIosId, chatIsIos } from '../../lib/platform/wa.js'

// iPhone sirf merender sebagian tombol native flow (reply, url, copy, call). Tombol list (single_select),
// address, location, aur reminder nahi dikenali iOS, aur satu saja jo nahi dikenali sakta hai bana raha
// tamam paigham nahi tampil, jadi penerima iPhone sakta hai versi ringkas.
// Jo dicek hai PENERIMA, nahi hai pengirim command: di chat pribadi se paigham terakhir lawan bicara
// (bot ye sering istemal hota hai owner se Android, sementara lawan bicaranya iPhone); di group se pengirim command.
const isIosMessage = (m) => isIosId(m.key?.id) || (!m.isGroup && chatIsIos(m.chat))

let handler = async (m, { sock, jid, prefix }) => {
    const p = prefix || '.'

    if (isIosMessage(m)) {
        return sock.sendButtons(jid, {
            image: global.kthumb?.utama,
            text: 'Chunein menu jo aap butuhkan 👇',
            footer: global.namebot || 'Bot',
            mentions: [m.sender],
            buttons: [
                { type: 'reply', text: 'MENU', id: `${p}menu` },
                { type: 'url', text: 'Youtube', url: '' },
                { type: 'call', text: 'Call', phone: global.owners?.[0] || '628999' },
                { type: 'copy', text: 'Copy', code: 'message', id: '123456789' },
                { type: 'reply', text: 'Owner Bot', id: `${p}owner` }
            ]
        }, { quoted: m })
    }

    await sock.sendButtons(jid, {
        image: global.kthumb?.utama,
        text: 'Chunein menu jo aap butuhkan 👇',
        footer: global.namebot || 'Bot',
        mentions: [m.sender],
        newsletter: { name: global.nameSaluran, jid: global.idSaluran },
        business: true,
        buttons: [
            {
                type: 'list',
                text: 'MENU',
                sections: [{
                    title: 'List menu jo sering istemal hota hai',
                    highlight_label: 'Populer',
                    rows: [{ title: 'Menu', description: '📌 Menampilkan Menu', id: `${p}menu` }]
                }]
            },
            { type: 'url', text: 'Youtube', url: '' },
            { type: 'call', text: 'Call', phone: global.owners?.[0] || '628999' },
            { type: 'copy', text: 'Copy', code: 'message', id: '123456789' },
            { type: 'reminder', text: 'Reminder', id: 'message' },
            { type: 'cancel_reminder', text: 'Cancel Reminder', id: 'message' },
            { type: 'address', text: 'Address Paigham', id: 'indonesia' },
            { type: 'location', text: 'Send Location' },
            { type: 'reply', text: 'Owner Bot', id: `${p}owner` }
        ]
    }, { quoted: m })
}

handler.command = ['listdemo']
handler.tags = ['main']

export default handler
