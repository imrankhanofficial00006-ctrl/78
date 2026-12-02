// cr: Abdul MD
import * as V from '../../lib/services/vps-do.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const busy = new Set()

let handler = async (m, ctx) => {
    const { sock, reply, prefix, command, text } = ctx
    if (!(await V.guard(m, ctx))) return

    const plans = V.plans()
    const spec = plans[command]
    if (!spec) return reply('Paket VPS nahi mila.')

    const hostname = String(text || '').trim().split(/\s+/)[0]
    if (!hostname) {
        return reply([
            `☾ ${V.B('FORMAT')}`, `${prefix}${command} <hostname>`, `Contoh : ${prefix}${command} myserver`, '',
            V.B('Paket tersedia'),
            ...Object.entries(plans).map(([k, s]) => `• ${prefix}${k} — ${s.ram} RAM, ${s.cpu}`)
        ].join('\n'))
    }
    if (!/^[a-zA-Z0-9-]{1,63}$/.test(hostname)) return reply('Hostname sirf boleh huruf, number, aur minus (maks 63 karakter).')
    if (busy.has(hostname.toLowerCase())) return reply('VPS ke sath hostname wo ho raha banaya gaya.')
    busy.add(hostname.toLowerCase())

    try {
        const password = V.genPassword()
        const region = V.DO().region || 'sgp1'
        await reply(`☾ ${V.B('MEMBUAT VPS')}\n${V.LINE}\nHostname : ${hostname}\nSpek     : ${spec.ram} RAM, ${spec.cpu}\nRegion   : ${region}`)

        const created = await V.call('POST', '/droplets', {
            name: hostname, region, size: spec.size, image: V.DO().image || 'ubuntu-22-04-x64',
            backups: false, ipv6: true, tags: V.DO().tags || ['haimiya-bot'],
            user_data: `#cloud-config\npassword: ${password}\nchpasswd: { expire: False }\nssh_pwauth: True`
        })
        if (!created.ok) return reply(V.errText(prefix, command, created))

        const id = created.data.droplet.id
        await reply(`☾ ${V.B('MENUNGGU VPS SIAP')}\n${V.LINE}\nID : ${id}\nEstimasi sekitar 1 minute.`)

        // intezar karein status chalu hai + IP publik (maks ~3 minute), pengganti sleep 60 second Haimiya
        let info = null
        for (let i = 0; i < 18; i++) {
            await V.sleep(10000)
            const r = await V.call('GET', `/droplets/${id}`)
            if (r.ok && r.data.droplet.status === 'active' && V.publicIp(r.data.droplet) !== '-') { info = r.data.droplet; break }
        }
        const ip = info ? V.publicIp(info) : 'belum tersedia (cek .cekvps ' + id + ')'

        const detail = [
            `☾ ${V.B('VPS BERHASIL DIBUAT')}`, V.LINE,
            `ID       : ${id}`, `Hostname : ${hostname}`, `IP       : ${ip}`, `User     : root`, `Password : ${password}`, V.LINE,
            `RAM      : ${spec.ram}`, `CPU      : ${spec.cpu}`, `Region   : ${region}`, `OS       : Ubuntu 22.04`, V.LINE,
            'Simpan data ini baik-baik. Password tidak bisa dikirim ulang.'
        ].join('\n')

        const sent = await sock.sendMessage(m.sender, { text: detail }).then(() => true).catch(() => false)
        await reply(sent
            ? `☾ ${V.B('VPS SIAP')}\n${V.LINE}\nData login bheja gaya ke chat pribadi aap.`
            : `☾ ${V.B('VPS SIAP')}\n${V.LINE}\nDM nakaam, jadi data login ditampilkan di sini:\n\n${detail}`)
    } finally { busy.delete(hostname.toLowerCase()) }
}

handler.command = Object.keys(V.plans())
handler.help = Object.keys(V.plans()).slice(0, 1)
handler.tags = ['vps']
const __plugin = handler

// satu command = naam file; command purana jadi sub-command
export default oneCommand(__plugin, 'createvps', { menu: true })
