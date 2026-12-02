// cr: Abdul MD
// ───────── gbank ─────────
// Dipecah se plugins/rpg/ekonomi.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGbank = rpgCmd(["gbank"], async (A) => {
    const { initRpgUser, sender, m, rpgDb, ensureBankFields, reply, rpgGuildDb, saveGuild, text, fmt, saveRpg, isGuildLeaderOrOfficer } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, m.pushName)
              const me = rpgDb[sender]; ensureBankFields(me)

              if (!me.guild) return reply('⚠️ Aap abhi nahi tergabung guild.')

              // auto-init struktur guild
              rpgGuildDb[me.guild] ??= { bank: 0, leader: null, officers: [], name: `Guild-${me.guild}` }
              const g = rpgGuildDb[me.guild]

              // fallback: agar abhi nahi maujood hai leader, tetapkan user pertama sebagai leader
              if (!g.leader) { g.leader = sender; saveGuild() }

              const args = (text||'').trim().split(/\s+/)
              const aksi = (args[0]||'').toLowerCase()
              const jumlah = parseInt(args[1],10)

              if (!aksi) {
                return reply(
            `🏰 *GUILD BANK*
            gbank balance                → check karein balance guild
            gbank setor <jumlah>       → setor coin ke guild
            gbank tarik <jumlah>       → tarik (ketua/officer saja)`)
              }

              if (aksi === 'saldo') {
                return reply(`🏦 Balance Guild *${g.name}*: ${fmt(g.bank)}`)
              }

              if (aksi === 'setor') {
                if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('⚠️ Daalein jumlah.')
                if (me.coin < jumlah) return reply('❌ Coin nahi cukup.')
                me.coin -= jumlah
                g.bank += jumlah
                saveRpg(); saveGuild()
                return reply(`✅ Setor ${fmt(jumlah)} coin ke bank guild.\nSaldo guild: ${fmt(g.bank)}`)
              }

              if (aksi === 'tarik') {
                const allowed = isGuildLeaderOrOfficer(sender)
                if (!allowed) return reply('❌ Sirf ketua/officer jo boleh tarik.')
                if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('⚠️ Daalein jumlah.')
                if (g.bank < jumlah) return reply('❌ Balance guild nahi cukup.')
                g.bank -= jumlah
                me.coin += jumlah
                saveRpg(); saveGuild()
                return reply(`✅ Tarik ${fmt(jumlah)} coin se bank guild.\nSaldo guild: ${fmt(g.bank)}`)
              }

              return reply('❓ Command gbank nahi dikenali.')
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdGbank, 'gbank')
