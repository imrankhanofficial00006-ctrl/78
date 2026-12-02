// cr: Abdul MD
// Plugin Abdul MD (game/plane.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/plane.js'), { category: 'game', name: 'game-plane' })
