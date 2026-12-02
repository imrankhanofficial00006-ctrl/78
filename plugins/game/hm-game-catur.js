// cr: Abdul MD
// Plugin Abdul MD (game/catur.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/catur.js'), { category: 'game', name: 'game-catur' })
