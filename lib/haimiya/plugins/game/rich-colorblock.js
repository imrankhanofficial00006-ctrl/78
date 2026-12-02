// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Color Block Puzzle (HTML interaktif di chat WhatsApp)
 * Sumber game: Hitoshi MD. HTML ada di lib/richgames/colorblock.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "colorblock",
  title: "Color Block Puzzle",
  emoji: "🧩",
  command: ["colorblock", "colorblockpuzzle", "cbp"],
  help: ["colorblock"]
})
