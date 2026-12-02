// cr: Abdul MD
// ───────── gitclone ─────────
// Dipecah se plugins/download/storage.js (dulu digabung ke sath feature lain mein satu file)

import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const _gitclone = (() => {
const regex = /(?:https|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/(.+)/i
var handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!args[0]) throw `Misaal user ${usedPrefix}${command} https://github.com/user/repo`
    if (!regex.test(args[0])) throw 'Url Tidak Valid! '
    let [_, user, repo] = args[0].match(regex) || []
    repo = repo.split(/[\/?#]/)[0].replace(/\.git$/, '')
    let url = `https://api.github.com/repos/${user}/${repo}/zipball`
    let head = await fetch(url, { method: 'HEAD' })
    let disposition = head.headers.get('content-disposition')
    if (!head.ok || !disposition) throw 'Repo tidak ditemukan atau bersifat private!'
    let filename = disposition.match(/attachment; filename=(.*)/)?.[1] || `${repo}.zip`
    await m.reply(`D o w n l o a d i n g. . .`)
    await conn.sendFile(m.chat, url, filename, null, m)
}
handler.help = ['gitclone'].map(v => v + ' <url>')
handler.tags = ['download']
handler.command = ['gitclone']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_gitclone.tags = ['download']   // category menu (dulu se mergePlugins)

// satu command = naam file
export default oneCommand(_gitclone, 'gitclone')
