// cr: Abdul MD
// Plugin Abdul MD (game/droneview.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/droneview.js'), { category: 'game', name: 'game-droneview' })
