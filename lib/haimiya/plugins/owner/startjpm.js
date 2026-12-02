// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const { loadJPM, setRunning } = require('../../library/jpm')
const { startJPMScheduler } = require('../../library/jpmScheduler')

let handler = async (m, { KUREZA, isCreator, Reply, prefix }) => {
    if (!isCreator) return Reply('❌ Fitur ini khusus untuk Owner Bot!')

    startJPMScheduler(KUREZA)

    const pfx = prefix || '.'
    const db = loadJPM()

    if (!db.enabled) return Reply(`❌ Auto JPM abhi nahi diaktifkan!\n\nAktifkan dulu ke sath: ${pfx}autojpm on`)
    if (!db.jobs || db.jobs.length === 0) return Reply(`❌ Abhi nahi maujood hai paigham!\n\nTambahkan ke sath: ${pfx}addjpm <paigham>`)

    setRunning(true)
    return Reply('▶️ Auto JPM dilanjutkan. Jadwal pesan akan berjalan kembali secara otomatis.')
}

handler.command = ['startjpm']
handler.owner = true

module.exports = handler
