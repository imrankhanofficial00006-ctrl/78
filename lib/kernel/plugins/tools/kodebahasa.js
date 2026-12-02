// cr: Abdul MD
import { KODE_BAHASA } from '../../lib/core/file.js'
import { sleep } from '../../lib/core/system.js'

let handler = async (m, { reply }) => {
    await reply(KODE_BAHASA)
    await sleep(2500) // jeda agar paigham terlihat berurutan
    await reply('Kode bahasa ye istemal hota hai ke liye menentukan terjemahan se bahasa apa ke bahasa apa. Misaal: id|en berarti se Indonesia ke Inggris.')
}

handler.command = ['kodebahasa']
handler.help = ['kodebahasa']
handler.tags = ['tools']

export default handler
