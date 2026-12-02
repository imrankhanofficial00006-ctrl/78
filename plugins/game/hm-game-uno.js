// cr: Abdul MD
// Plugin Abdul MD (game/uno.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/uno.js'), { category: 'game', name: 'game-uno' })
