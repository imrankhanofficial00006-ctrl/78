// cr: Abdul MD
// Plugin Abdul MD (game/tictactoe-plugin.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/tictactoe-plugin.js'), { category: 'game', name: 'game-tictactoe-plugin' })
