// cr: Abdul MD
import { dioBefore } from '../../lib/engine/plugins.js'

// Plugin pasif: dipanggil ke liye paigham biasa (baghair command) aur sirf memproses
// agar maujood hai game fun jo ho raha berjalan di chat ye (tebak, cepatketik, hilo, hitungbenda, topik, mastermind).
const handler = (m, ctx) => dioBefore(m, ctx)

handler.tags = ['fun']
handler.customPrefix = /^[\s\S]+$/

export default handler
