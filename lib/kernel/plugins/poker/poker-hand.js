// cr: Abdul MD
// ───────── poker-hand ─────────
// .poker-hand — bhejein ulang kartu pribadi (boleh istemal hota hai di chat pribadi bot)
// Mesin game maujood hai di lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'hand')

handler.command = ['poker-hand']
handler.help = ['poker-hand']
handler.tags = ['poker']
handler.group = false

export default handler
