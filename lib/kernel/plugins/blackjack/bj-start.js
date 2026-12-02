// cr: Abdul MD
// ───────── bj-start ─────────
// .bj-start — shuru karein ronde (pembuat meja / admin)
// Mesin game maujood hai di lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'start')

handler.command = ['bj-start']
handler.help = ['bj-start']
handler.tags = ['blackjack']
handler.group = true

export default handler
