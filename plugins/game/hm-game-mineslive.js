// cr: Abdul MD
// Plugin Abdul MD (game/mineslive.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/mineslive.js'), { category: 'game', name: 'game-mineslive' })
