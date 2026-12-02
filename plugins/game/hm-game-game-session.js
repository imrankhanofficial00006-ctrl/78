// cr: Abdul MD
// Plugin Abdul MD (game/game-session.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/game-session.js'), { category: 'game', name: 'game-game-session' })
