// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * .swch — Status Saluran WhatsApp (diadaptasi dari Abdul MD)
 *
 *   .swch teks                     -> status teks (warna acak)
 *   .swch teks | biru              -> status teks warna biru
 *   kirim/reply gambar atau video + .swch caption
 *   reply audio + .swch            -> voice note
 *   .swch <link/ID saluran> teks   -> ke saluran lain (default: global.swchConfig.idSaluran)
 *   .swch cek                      -> cek kemampuan bot & izin saluran
 *
 * Pengaturan (settings.js → global.swchConfig) tetap dipakai: requireAdmin, postToFeed,
 * statusAttribution, resolveServerId, ackTimeoutMs, defaultBgColor, randomColor (false = pakai defaultBgColor).
 */
const cs = require('../../lib/channelstatus.cjs')

let handler = async (m, { KUREZA, isCreator, Reply, args, text, prefix, command, example }) => {
    if (!isCreator) return Reply(global.mess.owner)
    const conf = global.swchConfig || {}
    const defaultJid = conf.idSaluran || global.idSaluran || ''
    const rawArgs = String(text || '').trim()
    const first = (args[0] || '').toLowerCase()

    try {
        // ───────── .swch check karein ─────────
        if (first === 'cek' || first === 'check') {
            const cap = cs.capabilities(KUREZA)
            let t = null, izin = 'tidak dicek'
            try {
                const ref = cs.parseRef(args[1]) || (defaultJid ? { type: 'jid', jid: defaultJid } : null)
                if (ref) t = await cs.metadata(KUREZA, ref)
                if (t && cap.canPost) {
                    const p = await cs.check(KUREZA, t.id)
                    izin = p?.error ? `nakaam check karein: ${p.error}` : p?.canPost ? 'boleh' : 'tidak boleh'
                }
            } catch (e) { izin = `gagal: ${cs.explain(e)}` }
            return Reply(
                `\`⌜ Check karein Status Saluran ⌟\`\n` +
                `> ◦ Bhejein status : *${cap.status ? 'ada' : 'TIDAK ADA'}*\n` +
                `> ◦ Check karein izin status : *${cap.canPost ? 'ada' : 'tidak ada'}*\n` +
                `> ◦ Baca metadata : *${cap.metadata ? 'ada' : 'tidak ada'}*\n` +
                `> ◦ Saluran : *${t ? t.name : (defaultJid || 'belum diatur')}*\n` +
                (t ? `> ◦ Peran bot : *${t.role ? t.role.toLowerCase() : 'tidak diketahui'}*\n> ◦ Izin status : *${izin}*\n` : '') +
                `\n💡 ${cap.status ? 'Siap memposting status saluran.' : 'Update paket baileys supaya status saluran bisa dikirim.'}`
            )
        }

        // ───────── tentukan saluran tujuan ─────────
        let target = { id: defaultJid, name: conf.namaSaluran || defaultJid, role: '' }
        let body = rawArgs
        const ref = cs.parseRef(args[0])
        if (ref) {
            target = await cs.metadata(KUREZA, ref)
            body = args.slice(1).join(' ')
        } else if (!/@newsletter$/i.test(defaultJid)) {
            return Reply(
                `\`⌜ Target Saluran Nahi Mila ⌟\`\n` +
                `> ◦ Info : *Set global.idSaluran di settings.js ya sertakan link/ID saluran*\n` +
                `> ◦ Contoh : ${prefix + command} https://whatsapp.com/channel/xxxx Halo`
            )
        }

        // ───────── media / text ─────────
        const q = m.quoted ? m.quoted : m
        const mime = (q.msg || q).mimetype || ''
        const isImg = /image/.test(mime), isVid = /video/.test(mime), isAud = /audio/.test(mime)

        // pecah "text | warna"
        let caption = '', colorName = ''
        for (const part of body.split('|').map((v) => v.trim()).filter(Boolean)) {
            if (!colorName && cs.COLORS[part.toLowerCase()] && caption) colorName = part.toLowerCase()
            else caption = caption ? `${caption} | ${part}` : part
        }
        if (!caption && m.quoted && !isImg && !isVid && !isAud) caption = m.quoted.text || m.quoted.caption || ''
        if (!caption && (isImg || isVid) && m.quoted) caption = m.quoted.caption || m.quoted.text || ''

        if (!mime && !caption) {
            return Reply(
                `\`⌜ Status Saluran ⌟\`\n` +
                `> ◦ ${prefix}swch <text> → status text\n` +
                `> ◦ ${prefix}swch <text> | biru → chunein warna\n` +
                `> ◦ Bhejein/reply tasveer ya video + ${prefix}swch <caption>\n` +
                `> ◦ Reply audio + ${prefix}swch → awaz note\n` +
                `> ◦ ${prefix}swch <link saluran> <text> → saluran lain\n` +
                `> ◦ ${prefix}swch check karein → check karein kemampuan & izin\n\n` +
                `🎨 Warna: ${cs.colorNames().join(', ')}`
            )
        }
        if (!isImg && !isVid && !isAud && caption.length > 2000) return Reply('Teks terlalu panjang (maks 2000 karakter).')

        // ───────── check karein izin admin ─────────
        if (conf.requireAdmin !== false) {
            let role = target.role
            if (!role && /@newsletter$/i.test(target.id) && typeof KUREZA.newsletterMetadata === 'function') {
                try { role = (await cs.metadata(KUREZA, { type: 'jid', jid: target.id })).role } catch (e) {
                    if (/403|401|not-authorized|forbidden/i.test(String(e))) role = 'NOT_AUTHORIZED'
                }
            }
            if (role && !cs.isAdminRole(role)) {
                return Reply(
                    `\`⌜ Akses Saluran Ditolak ⌟\`\n` +
                    `> ◦ Status : *Bot Nahi hai Admin Saluran*\n` +
                    `> ◦ Saluran : *${target.name}*\n` +
                    `> ◦ Target JID : *${target.id}*\n` +
                    `> ◦ Peran Akun Bot : *${role === 'NOT_AUTHORIZED' ? 'Subscriber / Tamu' : role.toLowerCase()}*\n\n` +
                    `⚠️ Akun bot *wajib* dipromosikan menjadi *Admin* ya *Owner* di saluran tersebut.`
                )
            }
        }

        Reply(global.mess.wait)

        // ───────── susun payload ─────────
        let payload, feed, label
        if (isImg || isVid || isAud) {
            let buf
            try { buf = await q.download() } catch (e) { return Reply('Gagal mengunduh media. Coba kirim ulang gambar/videonya.') }
            if (isImg) { payload = { image: buf, caption }; feed = { image: buf, caption }; label = 'Gambar' }
            else if (isVid) { payload = { video: buf, caption }; feed = { video: buf, caption }; label = 'Video' }
            else {
                let vn = buf
                try { vn = await cs.toVN(buf) } catch (e) { console.warn('swch toVN:', e.message) }
                payload = { audio: vn }; feed = { audio: vn, mimetype: 'audio/ogg; codecs=opus', ptt: true }; label = 'Audio (voice note)'
            }
        } else {
            const useRandom = conf.randomColor !== false
            const bg = cs.pickColor(colorName, useRandom ? null : (conf.defaultBgColor || '#25D366'))
            payload = { text: caption, background: bg, backgroundColor: bg }
            feed = { text: caption }
            label = 'Teks'
        }

        // ───────── bhejein status ─────────
        const opts = {
            statusAttribution: conf.statusAttribution ?? true,
            resolveServerId: conf.resolveServerId ?? true,
            ackTimeoutMs: conf.ackTimeoutMs || 15000
        }
        let res = null, statusSent = false, statusErr = null
        try { res = await cs.sendStatus(KUREZA, target.id, payload, opts); statusSent = true }
        catch (e) { statusErr = e; console.warn('swch status error:', e?.message || e) }

        // ───────── terbitkan bhi ke feed saluran ─────────
        let feedSent = false
        if (conf.postToFeed !== false) {
            try { await KUREZA.sendMessage(target.id, feed); feedSent = true }
            catch (e) { console.warn('swch feed post error:', e?.message || e) }
        }

        if (!statusSent && !feedSent) throw statusErr || new Error('Bhejne mein nakami hui ke status maupun feed saluran.')

        const serverId = res?.newsletterStatusServerId || res?.newsletterStatusAck?.serverId || res?.serverId || res?.id || 'Terkirim'
        return Reply(
            `\`⌜ SWCH Kamyab ⌟\`\n` +
            `> ◦ Saluran : *${target.name}*\n` +
            `> ◦ Target JID : *${target.id}*\n` +
            `> ◦ Story Saluran : *${statusSent ? 'Terkirim' : 'Dilewati (' + cs.explain(statusErr) + ')'}*\n` +
            (statusSent ? `> ◦ Server ID : *${serverId}*\n` : '') +
            (feedSent ? `> ◦ Feed Saluran : *Terbit (Langsung Muncul)*\n` : '') +
            `> ◦ Tipe Konten : *${label}*` +
            (!isImg && !isVid && !isAud && statusSent ? `\n> ◦ Warna : *${colorName || 'acak'}*` : '')
        )
    } catch (e) {
        console.error('swch error:', e)
        return Reply(`\`⌜ SWCH Nakaam ⌟\`\n> ◦ Error : *${cs.explain(e)}*`)
    }
}

handler.command = ['swch', 'upswch', 'statusch', 'statussaluran', 'postch', 'updatech']
handler.help = ['swch <teks> | warna']
handler.tags = ['channel']

module.exports = handler
