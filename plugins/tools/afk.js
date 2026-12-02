// cr: Abdul MD
const { setAfk } = require('../../lib/guard')

module.exports = {
  name: 'afk',
  command: ['afk'],
  category: 'tools',
  desc: 'Tandai dirimu ho raha AFK',
  usage: '[alasan]',
  run: async ({ sender, text, reply }) => {
    setAfk(sender, text.slice(0, 100))
    await reply(`💤 Aap abhi AFK${text ? `: ${text.slice(0, 100)}` : ''}\nOrang jo mention aap akan diberi tahu. Bhejein paigham apa saja ke liye wapis.`)
  }
}
