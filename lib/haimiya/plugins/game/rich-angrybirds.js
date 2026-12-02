// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Angry Birds (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/angrybirds.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "angrybirds",
  title: "Angry Birds",
  emoji: "🐦",
  command: ["angrybirds", "angrybird", "abirds"],
  help: ["angrybirds"]
})
