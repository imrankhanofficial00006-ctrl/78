// cr: Abdul MD
// ───────── escrow ─────────
// Dipecah se plugins/rpg/ekonomi.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdEscrow = rpgCmd(["escrow"], async (A) => {
    const { initRpgUser, sender, m, rpgDb, ensureBankFields, text, reply, bankCfg, fmt, pushLog, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, m.pushName)
              const me = rpgDb[sender]; ensureBankFields(me)

              const args = (text||'').trim().split(/\s+/)
              const aksi = (args[0]||'').toLowerCase()
              const jumlah = parseInt(args[1],10)
              const tagJid = (m.mentionedJid && m.mentionedJid[0]) || null

              if (!aksi) {
                return reply(
            `🤝 *ESCROW (Titipan Aman)*
            escrow banayein <jumlah> @user  → tahan dana se tabungan aap
            escrow check karein                   → dekhein escrow on (punyamu)
            escrow konfirmasi            → CAIR ke penerima (sakta hai oleh pengirim ya penerima)
            escrow cancel                 → batalkan & paise wapis ke tabungan pengirim`)
              }

              if (aksi === 'buat') {
                if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Minimal escrow ${fmt(bankCfg.minAmount)}.`)
                if (!tagJid) return reply('⚠️ Tag penerima: *escrow banayein <jumlah> @user*')
                if (me.bank < jumlah) return reply('❌ Tabungan nahi cukup.')

                initRpgUser(tagJid, 'Player')
                const you = rpgDb[tagJid]; ensureBankFields(you)

                if (me.escrow) return reply('⚠️ Aap abhi bhi punya escrow on. Selesaikan dulu.')
                me.bank -= jumlah
                me.escrow = { amount: jumlah, target: tagJid, by: sender, confirmed: false }
                pushLog(me, `ESCROW Banayein -${fmt(jumlah)} → @${tagJid.split('@')[0]}`)
                saveRpg()
                return reply(`✅ Escrow ${fmt(jumlah)} coin banaya gaya ke liye @${tagJid.split('@')[0]}.`, { mentions: [tagJid] })
              }

              if (aksi === 'cek') {
                if (!me.escrow) return reply('ℹ️ Nahi maujood hai escrow on.')
                const e = me.escrow
                return reply(`💼 Escrow: ${fmt(e.amount)} → @${(e.target||'').split('@')[0]}\nStatus: ${e.confirmed ? 'Selesai' : 'Menunggu konfirmasi'}`)
              }

              if (aksi === 'konfirmasi') {
                // Konfirmasi sakta hai dilakukan oleh PENGIRIM (owner escrow) ya PENERIMA
                // Agar command datang se penerima, talash karein escrow milik pengirim jo targetnya = sender (penerima)
                let ownerId = sender
                let escrowOwner = rpgDb[ownerId]
                let isReceiverConfirm = false

                if (!escrowOwner.escrow) {
                  // koshish karein talash karein escrow se shakhs lain jo menargetkan 'sender' (penerima)
                  const ownerEntry = Object.entries(rpgDb).find(([,u]) => u && u.escrow && u.escrow.target === sender)
                  if (!ownerEntry) return reply('❌ Nahi maujood hai escrow jo menujumu ya milikmu.')
                  ownerId = ownerEntry[0]
                  escrowOwner = rpgDb[ownerId]
                  isReceiverConfirm = true
                }

                const e = escrowOwner.escrow
                if (!e) return reply('❌ Nahi maujood hai escrow on.')
                if (e.target !== (isReceiverConfirm ? sender : e.target)) {
                  // safety, chahiye always pass above
                }

                initRpgUser(e.target, 'Player'); ensureBankFields(rpgDb[e.target])
                rpgDb[e.target].bank += e.amount
                pushLog(escrowOwner, `ESCROW CAIR -${fmt(e.amount)} → @${e.target.split('@')[0]}`)
                pushLog(rpgDb[e.target], `ESCROW TERIMA +${fmt(e.amount)} se @${ownerId.split('@')[0]}`)
                escrowOwner.escrow = null
                saveRpg()
                return reply(`🤝 Escrow khatam. ${fmt(e.amount)} coin cair ke @${e.target.split('@')[0]}.`, { mentions: [e.target] })
              }

              if (aksi === 'batal') {
                if (!me.escrow) return reply('❌ Nahi maujood hai escrow on.')
                const e = me.escrow
                me.bank += e.amount
                pushLog(me, `ESCROW Cancel +${fmt(e.amount)} (wapis ke tabungan)`)
                me.escrow = null
                saveRpg()
                return reply('❌ Escrow dibatalkan. Coin dikembalikan ke tabungan.')
              }

              return reply('❓ Command escrow nahi dikenali.')
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdEscrow, 'escrow')
