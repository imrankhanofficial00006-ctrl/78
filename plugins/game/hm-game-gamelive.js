// cr: Abdul MD
// Plugin Abdul MD (game/gamelive.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/game/gamelive.js'), { category: 'game', name: 'game-gamelive' })
