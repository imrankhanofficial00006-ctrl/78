// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Super Mario Mini (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/supermario.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "supermario",
  title: "Super Mario Mini",
  emoji: "🍄",
  command: ["supermario", "mario"],
  help: ["supermario"]
})
