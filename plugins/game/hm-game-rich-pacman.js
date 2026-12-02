// cr: Abdul MD
// Plugin Abdul MD (game/rich-pacman.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/rich-pacman.js'), { category: 'game', name: 'game-rich-pacman' })
