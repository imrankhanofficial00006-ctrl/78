// cr: Abdul MD
module.exports = {
  name: 'join',
  command: ['join'],
  category: 'owner',
  desc: 'Daalein bot ke group lewat link undangan',
  usage: '<link group>',
  owner: true,
  run: async ({ sock, text, prefix, reply }) => {
    const code = text.match(/chat\.whatsapp\.com\/([A-Za-z0-9]{10,})/i)?.[1]
    if (!code) return reply(`Misaal: ${prefix}join https://chat.whatsapp.com/xxxxxxxx`)
    try {
      await sock.groupAcceptInvite(code)
      await reply('Kamyab bergabung ke group.')
    } catch (err) {
      await reply(`Nakaam bergabung: ${err.message || 'link tidak valid / kedaluwarsa'}.`)
    }
  }
}
