// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Speedy Dash (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/speedydash.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "speedydash",
  title: "Speedy Dash",
  emoji: "⚡",
  command: ["speedydash", "speedydashgame"],
  help: ["speedydash"]
})
