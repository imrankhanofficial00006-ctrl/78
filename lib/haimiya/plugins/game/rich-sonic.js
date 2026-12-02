// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Sonic Speedy Dash (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/sonic.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "sonic",
  title: "Sonic Speedy Dash",
  emoji: "🦔",
  command: ["sonic", "speedy", "speeddash"],
  help: ["sonic"]
})
