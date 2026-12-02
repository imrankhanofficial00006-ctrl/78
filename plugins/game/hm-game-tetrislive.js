// cr: Abdul MD
// Plugin Abdul MD (game/tetrislive.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/tetrislive.js'), { category: 'game', name: 'game-tetrislive' })
