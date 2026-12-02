// cr: Abdul MD
// ───────── weather ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdWeather = rpgCmd(["weather"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const cuaca = ['cerah', 'hujan', 'badai', 'berkabut']
              const now = cuaca[Math.floor(Math.random() * cuaca.length)]
              global.rpgWeather = now
              reply(`🌦️ Cuaca din ye: *${now.toUpperCase()}*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdWeather, 'weather')
