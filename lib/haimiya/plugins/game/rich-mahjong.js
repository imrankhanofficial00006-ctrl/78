// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Kyoko Mahjong (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/mahjong.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "mahjong",
  title: "Kyoko Mahjong",
  emoji: "🀄",
  command: ["mahjong", "mjong", "mj", "kyoko"],
  help: ["mahjong"]
})
