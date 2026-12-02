// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Stickman (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/stickman.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "stickman",
  title: "Stickman",
  emoji: "🕴️",
  command: ["stickman", "stick", "stickgame"],
  help: ["stickman"]
})
