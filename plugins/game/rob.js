// cr: Abdul MD
const { getUser, save, rp, rand, duration, cooldown } = require('../../lib/game')
const { getTargets, isBot, userOf, sameUser } = require('../../lib/utils')

const HOUR = 60 * 60 * 1000

module.exports = {
  name: 'rob',
  command: ['rob', 'rampok', 'steal'],
  category: 'game',
  desc: 'Koshish karein curi paise member lain (cooldown 1 ghanta, berisiko)',
  usage: '@user',
  run: async ({ sock, msg, from, sender, args, prefix, reply }) => {
    const target = getTargets(msg, args).find((j) => !isBot(sock, j))
    if (!target) return reply(`Tag ya reply korbanmu.\nMisaal: ${prefix}rob @user`)
    if (sameUser(target, sender)) return reply('Chahte hain mencuri se diri sendiri? 😅')

    const me = getUser(sender)
    const left = cooldown(me, 'lastRob', HOUR)
    if (left) return reply(`Polisi abhi bhi berpatroli. Koshish karein dobara mein ${duration(left)}.`)
    if (me.money < 20000) return reply('Aap butuh minimal Rp20.000 di dompet sebagai modal (istemal hota hai ke liye denda agar nakaam).')

    const victim = getUser(target)
    if (victim.money < 20000) return reply('Korbannya miskin, dompetnya hampir khali. Talash karein target lain!')

    me.lastRob = Date.now()
    const tag = `@${userOf(target)}`
    if (rand(1, 100) <= 45) {
      const loot = Math.min(Math.floor(victim.money * (rand(5, 25) / 100)), 500000)
      victim.money -= loot
      me.money += loot
      save()
      return sock.sendMessage(from, { text: `🦹 Kamyab! Aap mencuri *${rp(loot)}* se ${tag}.`, mentions: [target] }, { quoted: msg })
    }

    const fine = Math.min(Math.floor(me.money * (rand(5, 15) / 100)) + 5000, me.money)
    me.money -= fine
    save()
    await sock.sendMessage(from, { text: `🚓 Aap tertangkap waqt mencoba mencuri se ${tag}! Denda *${rp(fine)}*.`, mentions: [target] }, { quoted: msg })
  }
}
