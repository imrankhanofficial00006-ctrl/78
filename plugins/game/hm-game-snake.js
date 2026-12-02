// cr: Abdul MD
// Plugin Abdul MD (game/snake.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/snake.js'), { category: 'game', name: 'game-snake' })
