// cr: Abdul MD
import { adapt, getCouple, rpgUser, partnerJid, say, tag, fmt, parseAmount, formatRemaining, PENDING_TTL } from '../../lib/engine/plugins.js'

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const c = getCouple(m)
  if (!c) return m.reply('💔 Aap abhi nahi punya pasangan.')
  const { rec } = c
  const cmd = String(command).toLowerCase()
  const mentions = [m.sender, c.partner]

  // ── dekhein balance ──
  if (cmd === 'tabungan') {
    const mine = rec.kontribusi[c.meNum] || 0
    const theirs = rec.kontribusi[c.pNum] || 0
    return say(conn, m,
`🐷 *TABUNGAN BERSAMA*

Balance: *${fmt(rec.tabungan)}* 💰
Setoranmu: ${fmt(mine)}
Setoran ${tag(c.partner)}: ${fmt(theirs)}

${usedPrefix}nabung <jumlah>
${usedPrefix}tariktabungan <jumlah>`, mentions)
  }

  // ── setor ──
  if (cmd === 'nabung') {
    const user = rpgUser(m.sender)
    const amount = parseAmount(args[0], user.money)
    if (!amount) return m.reply(`Misaal: ${usedPrefix}nabung 5000\n(sakta hai 5k, 2jt, ya all)`)
    if (user.money < amount) return m.reply(`❌ Uangmu kurang. Aap punya ${fmt(user.money)} 💰`)

    user.money -= amount
    rec.tabungan += amount
    rec.kontribusi[c.meNum] = (rec.kontribusi[c.meNum] || 0) + amount
    return say(conn, m,
`🐷 *MENABUNG*

${tag(m.sender)} menyetor ${fmt(amount)} 💰
Balance bersama: *${fmt(rec.tabungan)}* 💰`, mentions)
  }

  // ── ajukan tarik ──
  if (cmd === 'tariktabungan') {
    const amount = parseAmount(args[0], rec.tabungan)
    if (!amount) return m.reply(`Misaal: ${usedPrefix}tariktabungan 5000\n(sakta hai 5k, ya all)`)
    if (amount > rec.tabungan) return m.reply(`❌ Balance tabungan sirf ${fmt(rec.tabungan)} 💰`)

    rec.tarik = { by: c.meNum, amount, at: Date.now() }
    return say(conn, m,
`🏧 *PERMINTAAN TARIK TABUNGAN*

${tag(m.sender)} chahte hain menarik ${fmt(amount)} 💰
${tag(c.partner)}, setuju?

${usedPrefix}setujutarik  /  ${usedPrefix}tolaktarik
⏱️ Berlaku 1 ghanta`, mentions)
  }

  // ── setuju / tolak ──
  const req = rec.tarik
  if (!req || Date.now() - req.at > PENDING_TTL) {
    rec.tarik = null
    return m.reply('Nahi maujood hai permintaan tarik tabungan jo menunggu.')
  }
  if (req.by === c.meNum) {
    return m.reply(`❌ Permintaan ye zaroori hai disetujui pasanganmu.\nSisa waqt: ${formatRemaining(PENDING_TTL - (Date.now() - req.at))}`)
  }

  if (cmd === 'tolaktarik') {
    rec.tarik = null
    return say(conn, m, `❌ ${tag(m.sender)} menolak penarikan tabungan.`, mentions)
  }

  // setujutarik
  const amount = Math.min(req.amount, rec.tabungan)
  const requesterJid = rec.acct[req.by] || (await partnerJid(conn, c))
  rec.tarik = null
  if (amount <= 0) return m.reply('❌ Balance tabungan ho chuka khali.')

  rec.tabungan -= amount
  rpgUser(requesterJid).money += amount
  return say(conn, m,
`✅ *PENARIKAN DISETUJUI*

${tag(requesterJid)} menerima ${fmt(amount)} 💰
Sisa tabungan: ${fmt(rec.tabungan)} 💰`, [m.sender, c.partner, requesterJid])
}

handler.help = ['couple-tabungan nabung', 'couple-tabungan tabungan', 'couple-tabungan tariktabungan']
handler.tags = ['relationship']
handler.command = ['couple-tabungan', 'nabung', 'tabungan', 'tariktabungan', 'setujutarik', 'tolaktarik']
handler.as = 'nabung'
handler.group = true
handler.exp = 0

export default adapt(handler, { category: 'relationship' })
