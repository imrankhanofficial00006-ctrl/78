// cr: Abdul MD
// .uitest — diagnosa: kanal apa jo sakta hai istemal hota hai tombol di mein kartu HTML (clipboard, share, sendPrompt)
const richui = require('../../lib/richui')

module.exports = {
  name: 'uitest',
  command: ['uitest', 'tesui'],
  category: 'info',
  emoji: '🧪',
  desc: 'Tes kanal tombol par kartu HTML',
  run: async ({ sock, from, prefix, reply }) => {
    try {
      const card = richui.uiTest({ prefix })
      await richui.sendHtml(sock, from, card.html, card.label)
    } catch (err) {
      await reply(`Nakaam bana raha kartu tes: ${err.message}`)
    }
  }
}
