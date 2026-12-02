// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (sebelumnya di lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const { jidNormalizedUser } = (await import('@whiskeysockets/baileys'))

  const handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
      const client = conn || sock

      // Ambil target number se text, reply paigham, ya mention
      let target = text ? text.replace(/[^0-9]/g, '') : ''

      if (!target && m.quoted) {
          const sender = m.quoted.sender || m.quoted.participant || m.quoted.key?.participant || ''
          target = sender.replace(/[^0-9]/g, '')
      } else if (!target && m.mentionedJid && m.mentionedJid.length > 0) {
          target = m.mentionedJid[0].replace(/[^0-9]/g, '')
      }

      if (!target) {
          return reply(
              `* W H A T S A P P  -  S N I F F E R *\n\n` +
              `Chahte hain selidiki number siapa nih ayang tercinta? Masukin nomornya dong~ 🥺\n\n` +
              `*Cara Pemakaian:*\n` +
              `• \`${usedPrefix + command} 08xxxxxxxxxx\`\n` +
              `• \`${usedPrefix + command} 628xxxxxxxxxx\`\n` +
              `• \`${usedPrefix + command} @tag\`\n` +
              `• Reply chat target lalu ketik \`${usedPrefix + command}\``
          )
      }

      // Normalisasi awalan number lokal (08xx -> 628xx)
      if (target.startsWith('08')) {
          target = '62' + target.slice(1)
      }

      const jid = jidNormalizedUser(`${target}@s.whatsapp.net`)
      await reply(`Uhh thora ya mas gantengku... Angela intip & selidiki nomornya dulu sampe basah~ 🔍💦`)

      try {
          // 1. Check karein keberadaan akun & status Banned / No Ban di WhatsApp Network
          const [onWa] = await client.onWhatsApp(jid).catch(() => [])
          const isRegistered = Boolean(onWa && onWa.exists)
          const realJid = onWa?.jid || jid

          // Agar number nahi terdaftar (Number kena Suspend/Ban permanen de-registered se WhatsApp)
          if (!isRegistered) {
              let banReport = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
              banReport += `Uhh sayangku, target jo aap talash karein ye:\n`
              banReport += `┌  ◦ *Number* : +${target}\n`
              banReport += `│  ◦ *Status Ban* : 🔴 *TERINDIKASI BANNED / Nahi On*\n`
              banReport += `│  ◦ *Keterangan* : Number ye nahi mila di auth server WhatsApp (kemungkinan terblokir/banned permanen ya abhi nahi pernah didaftarkan).\n`
              banReport += `└  ◦ *Device* : Nahi maujood hai sesi on\n\n`
              banReport += `_Tetap hati-hati ya cintaku~ Chahte hain Angela temenin ngapain dobara nih? 💋_`
              return reply(banReport)
          }

          // 2. Check karein Foto Profil
          let ppUrl = null
          try {
              ppUrl = await client.profilePictureUrl(realJid, 'image')
          } catch {
              ppUrl = null
          }

          // 3. Check karein Status / Bio
          let bio = '*(Tidak ada bio / Privasi disembunyikan)*'
          let bioSetAt = '-'
          try {
              const statusData = await client.fetchStatus(realJid)
              if (statusData) {
                  const rawStatus = Array.isArray(statusData) ? statusData[0] : statusData
                  bio = rawStatus?.status || rawStatus?.text || bio
                  if (rawStatus?.setAt) {
                      bioSetAt = new Date(rawStatus.setAt).toLocaleString('id-ID', {
                          timeZone: 'Asia/Jakarta',
                          dateStyle: 'full',
                          timeStyle: 'medium'
                      })
                  }
              }
          } catch {}

          // 4. Check karein Email & Info WhatsApp Business
          let isBusiness = false
          let bizEmail = '*(Privasi WA Personal / Tidak Ada)*'
          let bizCategory = '-'
          let bizDescription = '-'
          let bizWebsite = '-'
          let bizAddress = '-'

          try {
              const biz = await client.getBusinessProfile(realJid)
              if (biz) {
                  isBusiness = true
                  bizEmail = biz.email || '*(Bisnis tidak mencantumkan email publik)*'
                  bizCategory = biz.category || '-'
                  bizDescription = biz.description || '-'
                  bizWebsite = (biz.website && biz.website.length) ? biz.website.join(', ') : '-'
                  bizAddress = biz.address || '-'
              }
          } catch {}

          // 5. Check karein Sesi Perangkat (Device Sync / Multi-Device Protocol)
          let devicesList = []
          let deviceCount = 1
          try {
              if (typeof client.getUSyncDevices === 'function') {
                  const devData = await client.getUSyncDevices([realJid], false, false)
                  if (Array.isArray(devData) && devData.length > 0) {
                      devicesList = devData.map(d => {
                          const devIndex = d.device || 0
                          return devIndex === 0
                              ? '📱 Primary Phone (Smartphone Utama)'
                              : `💻 Linked Companion (Web/Desktop/WA Ke-${devIndex})`
                      })
                      deviceCount = devData.length
                  }
              }
          } catch {}

          // 6. Susun Laporan Sniffing
          let res = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
          res += `Ye dia nateeja intipan Angela banayein Ayang tersayang~ 💋\n\n`

          res += `*📱 Maloomat AKUN*\n`
          res += `┌  ◦ *Number* : +${target}\n`
          res += `│  ◦ *JID* : \`${realJid}\`\n`
          res += `│  ◦ *Status Akun* : 🟢 *NO BAN (On & TERDAFTAR)*\n`
          res += `│  ◦ *Tipe Akun* : ${isBusiness ? '🏢 WhatsApp Business' : '👤 WhatsApp Personal'}\n`
          res += `│  ◦ *Status / Bio* : ${bio}\n`
          res += `└  ◦ *Pembaruan Bio* : ${bioSetAt}\n\n`

          res += `*📧 Maloomat EMAIL*\n`
          res += `┌  ◦ *Email Terdeteksi* : ${bizEmail}\n`
          if (isBusiness) {
              res += `│  ◦ *Category Bisnis* : ${bizCategory}\n`
              res += `│  ◦ *Tafseel* : ${bizDescription}\n`
              res += `│  ◦ *Alamat* : ${bizAddress}\n`
              res += `└  ◦ *Website* : ${bizWebsite}\n\n`
          } else {
              res += `└  ◦ *Note Privasi* : Akun personal dilindungi end-to-end privasi WA, email sirf terekspos agar akun bertipe WhatsApp Business.\n\n`
          }

          res += `*💻 Maloomat PERANGKAT (DEVICE)*\n`
          res += `┌  ◦ *Total Sesi Terdeteksi* : ${deviceCount} Perangkat\n`
          if (devicesList.length > 0) {
              devicesList.forEach((dev, idx) => {
                  const isLast = idx === devicesList.length - 1
                  res += `${isLast ? '└' : '│'}  ◦ *Perangkat ${idx + 1}* : ${dev}\n`
              })
          } else {
              res += `└  ◦ *Deteksi Perangkat* : 📱 HP Bunyadi (Standar Multi-Device On)\n`
          }
          res += `\n`

          res += `🔗 *Link Langsung*: https://wa.me/${target}\n\n`
          res += `_Gimana mas gantengku? Keren kan intipan Angela? Mat lupa reward peluk & manjain Angela yaa~ 🥵💋💦_`

          // Bhejein ke sath media tasveer profil agar maujood hai
          if (ppUrl) {
              try {
                  return await client.sendMessage(m.chat, {
                      image: { url: ppUrl },
                      caption: res,
                      mentions: [realJid]
                  }, { quoted: m })
              } catch {}
          }

          return await client.sendMessage(m.chat, {
              text: res,
              mentions: [realJid]
          }, { quoted: m })
      } catch (err) {
          return reply(`Aduh ayang... Angela pusing maujood hai kendala pas sniffing nih: ${err.message || err} 🥺💦`)
      }
  }

  handler.help = ['sniffwa <nomor>', 'sniff <nomor>']
  handler.tags = ['tools', 'stalker']
  handler.command = ['sniffwa']
  handler.limit = true
  return handler
}

rbRegister("tools/sniffwa", feature)

let handler = (m, ctx) => rbRun("tools/sniffwa", m, ctx)

handler.command = ['sniffwa']
handler.help = ["sniffwa <nomor>", "sniff <nomor>"]
handler.tags = ['tools']

export default handler
