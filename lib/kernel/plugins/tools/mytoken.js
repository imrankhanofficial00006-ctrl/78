// cr: Abdul MD
// .mytoken                  -> ringkasan sab token jo pernah aap save karein (disamarkan)
// .mytoken reset            -> delete karein Sab token milikmu
// .mytoken reset <layanan>  -> delete karein satu: github | vercel | do | panel
// Mengganti token: cukup set dobara (.settoken / .setvercel / .setdo / .setpanel), data purana automatic tertimpa.
import { allOwn, delOwn, SERVICES, mask } from '../../lib/core/usercreds.js'

const ALIAS = { github: 'github', gh: 'github', vercel: 'vercel', do: 'digitalocean', digitalocean: 'digitalocean', vps: 'digitalocean', panel: 'panel' }
const CMD = { github: 'settoken', vercel: 'setvercel', digitalocean: 'setdo', panel: 'setpanel' }
const when = (t) => (t ? new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }) : '-')

let handler = async (m, { text, prefix, reply, sender }) => {
    const [sub, which] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (/^(reset|hapus|delete|del)$/.test(sub || '')) {
        if (!which || which === 'all' || which === 'semua') {
            return reply(delOwn(sender) ? '🗑️ Semua token milikmu dihapus. Set lagi kapan saja kalau mau memakainya.' : 'Kamu belum menyimpan token apa pun.')
        }
        const svc = ALIAS[which]
        if (!svc) return reply(`Layanan nahi dikenal. Chunein: github, vercel, do, panel`)
        return reply(delOwn(sender, svc) ? `🗑️ Token ${SERVICES[svc].label} milikmu delete kiya gaya.` : `Aap abhi nahi menyimpan token ${SERVICES[svc].label}.`)
    }

    const mine = allOwn(sender)
    const rows = Object.keys(SERVICES).map(svc => {
        const v = mine[svc]
        if (!v) return `• ${SERVICES[svc].label}: abhi nahi diset  (${prefix}${CMD[svc]})`
        const main = svc === 'panel' ? `${v.domain} • ${mask(v.plta)}` : mask(v.token)
        return `• ${SERVICES[svc].label}: \`${main}\`\n   diperbarui ${when(v.updatedAt)}`
    })
    return reply(
        `🔑 *TOKEN Aap*\n\n${rows.join('\n')}\n\n` +
        `Badlein: set dobara ke sath token naya (automatic menimpa).\n` +
        `Reset satu: *${prefix}mytoken reset github*\nReset sab: *${prefix}mytoken reset*\n` +
        `_Token tersimpan permanen, zaroorat nahi set ulang baad bot restart._`
    )
}

handler.command = ['mytoken']
handler.help = ['mytoken']
handler.tags = ['tools']

export default handler
