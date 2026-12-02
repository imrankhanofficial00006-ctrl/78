// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Mortal Kombat (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/mortalkombat.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "mortalkombat",
  title: "Mortal Kombat",
  emoji: "🥊",
  command: ["mortalkombat", "mortal", "mk"],
  help: ["mortalkombat"]
})
