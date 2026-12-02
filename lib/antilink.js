// cr: Abdul MD
// Delete karein paigham berisi link di group jo mengaktifkan antilink
const config = require('../config')
const { getGroup } = require('./groups')
const { getGroupInfo, userOf } = require('./utils')

const WA_LINK = /chat\.whatsapp\.com\/[A-Za-z0-9]{8,}/i
const ANY_LINK = /(https?:\/\/|www\.)\S+|chat\.whatsapp\.com\/\S+/i

const warns = new Map() // `${group}:${number}` -> jumlah pelanggaran (reset waqt bot restart)

// return true agar paigham ditindak (supaya nahi diproses dobara)
async function handleAntiLink(sock, msg, { from, sender, body, isOwner }) {
  const mode = getGroup(from).antilink
  if (mode === 'off' || !body) return false
  if (!(mode === 'all' ? ANY_LINK : WA_LINK).test(body)) return false
  if (isOwner) return false

  const info = await getGroupInfo(sock, from, sender)
  if (info.isAdmin || !info.isBotAdmin) return false // admin bebas; bot zaroori hai admin ke liye delete kar raha

  await sock.sendMessage(from, { delete: msg.key })

  const maxWarn = config.antilink?.maxWarn ?? 3
  const key = `${from}:${userOf(sender)}`
  const count = (warns.get(key) || 0) + 1
  const tag = `@${userOf(sender)}`

  if (maxWarn > 0 && count >= maxWarn) {
    warns.delete(key)
    await sock.sendMessage(from, {
      text: `${tag} nikala gaya kyunke bhej raha link ${maxWarn}x.`,
      mentions: [sender]
    })
    await sock.groupParticipantsUpdate(from, [sender], 'remove')
  } else {
    warns.set(key, count)
    await sock.sendMessage(from, {
      text: `⚠️ ${tag}, dilarang bhej raha link di group ye!${maxWarn > 0 ? ` Peringatan ${count}/${maxWarn}.` : ''}`,
      mentions: [sender]
    })
  }
  return true
}

module.exports = { handleAntiLink }
