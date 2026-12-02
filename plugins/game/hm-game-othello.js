// cr: Abdul MD
// Plugin Abdul MD (game/othello.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/othello.js'), { category: 'game', name: 'game-othello' })
