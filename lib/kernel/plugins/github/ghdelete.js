// cr: Abdul MD
// .ghdelete <naam-repo> ya  -> delete karein repositori milik akun token
import axios from 'axios'
import { ghHeaders, ghErrMsg, ghNoToken, ghToken } from '../../lib/core/data.js'
import { reactTo } from '../../lib/core/file.js'

let handler = async (m, { sock, text, prefix, command, reply }) => {
    if (!ghToken()) return reply(ghNoToken(prefix))

    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    if (!args[0]) return reply(`❌ *Format ghalat hai!*\n\nMisaal: *${prefix}${command} naam-repo ya*`)

    const repoName = args[0].replace(/^https?:\/\/github\.com\//i, '').replace(/^[^\/]+\//, '').replace(/\/$/, '')
    // penghapusan permanen: wajib konfirmasi "ya"
    if (!/^(ya|yes|y)$/i.test(args[1] || '')) {
        return reply(`⚠️ Delete kar raha repo *${repoName}* nahi sakta hai dibatalkan.\nKetik: *${prefix}${command} ${repoName} ya*`)
    }

    await reactTo(sock, m, '⏳')
    try {
        const { data: user } = await axios.get('https://api.github.com/user', { headers: ghHeaders(), timeout: 15000 })
        await axios.delete(`https://api.github.com/repos/${user.login}/${repoName}`, { headers: ghHeaders(), timeout: 20000 })
        await reactTo(sock, m, '✅')
        return reply(`🗑️ *REPOSITORI Kamyab Delete kiya gaya*\n\nRepositori *${user.login}/${repoName}* telah delete kiya gaya permanen se akun GitHub.`)
    } catch (e) {
        console.error('[GHDELETE ERROR]', e?.response?.data || e?.message || e)
        await reactTo(sock, m, '❌')
        return reply(`❌ Nakaam delete kar raha repositori GitHub!\nReason: ${ghErrMsg(e)}`)
    }
}

handler.command = ['ghdelete']
handler.help = ['ghdelete <nama-repo> ya']
handler.tags = ['github']

export default handler
