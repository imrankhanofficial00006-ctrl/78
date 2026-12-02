// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
  let user = global.kdb.data.users[m.sender]
  if (!user) return

  if (user.rpg) return m.reply('🧙 Aap ho chuka memulai petualangan!')

  user.rpg = {
    level: 1,
    exp: 0,
    hp: 100,
    atk: 10,
    gold: 50,
    inventory: [],
    lastHunt: 0
  }

  m.reply(`🎮 Petualangan dimulai!\n\n📊 Level: 1\n❤️ HP: 100\n🪙 Gold: 50\n🔪 ATK: 10\n\nGunakan *.berburu* ke liye shuru karein bertarung!`)
}

handler.help = ['mulai']
handler.tags = ['rpg']
handler.command = /^mulai$/i
handler.limit = false

export default adapt(handler, { category: 'rpg' })
