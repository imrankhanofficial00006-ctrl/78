// cr: Abdul MD
// Referral
//   .invite              -> kode undanganmu + aadad-o-shumar
//   .kodeinvite KODE     -> istemal karein kode dost, kalian berdua sakta hai hadiah (sekali seumur hidup)
import { adapt } from '../../lib/engine/plugins.js'
import { cfg, store, kodeUser, beri, boostReward, happy, fiturFmt as fmt } from '../../lib/engine/features.js'

const teks = (r) => Object.entries(r).filter(([, v]) => v).map(([k, v]) => `${{ limit: '🎫', money: '💹', exp: '' }[k] || k} ${fmt(v)}`).join(' ')

let handler = async (m, { conn, command, args, usedPrefix }) => {
    const c = cfg('referral')
    if (!c.on) return m.reply('Feature referral ho raha dimatikan.')
    const user = global.kdb.data.users[m.sender]
    const k = store()

    // ───── istemal karein kode ─────
    if (/^(kodeinvite|pakaikode|redeeminvite|referral)$/i.test(command)) {
        const kode = String(args[0] || '').trim().toUpperCase()
        if (!kode) return m.reply(`Format: *${usedPrefix}kodeinvite KODE*\nMisaal: ${usedPrefix}kodeinvite AB12CD\n\n Minta kode temanmu lewat *${usedPrefix}invite*`)
        if (user.refBy) return m.reply('Aap ho chuka pernah memakai kode undangan.')
        const pemilik = k.refCodes[kode]
        if (!pemilik) return m.reply('Kode nahi mila.')
        if (pemilik === m.sender) return m.reply('🍡 Nahi sakta hai memakai kode sendiri ya~')
        const teman = global.kdb.data.users[pemilik]
        if (!teman) return m.reply('Owner kode nahi mila.')
        // cegah saling undang (A mengundang B, lalu B memakai kode A)
        if (teman.refBy === m.sender) return m.reply('🍡 Owner kode wo ho chuka aap undang, nahi sakta hai saling memakai.')
        if ((teman.refCount || 0) >= c.maxUndangan) return m.reply('Kode ye ho chuka mencapai limit undangan.')

        user.refBy = pemilik
        user.refTime = Date.now()
        teman.refCount = (teman.refCount || 0) + 1
        teman.refList = [...(teman.refList || []), m.sender].slice(-100)

        const untukKamu = beri(user, c.hadiahTeman)
        const untukTeman = beri(teman, c.hadiahPengundang)
        let ms = ''
        const hadiahMs = c.milestone?.[teman.refCount]
        if (hadiahMs) {
            const got = beri(teman, hadiahMs, { boost: false })
            ms = `\n🎉 Milestone ${teman.refCount} undangan: ${got.join(', ')}`
        }
        global.kdb.haimiya = k

        await conn.sendMessage(pemilik, {
            text: `🍋 *UNDANGANMU Kamyab!* 🍋\n\n${user.name || m.sender.split('@')[0]} memakai kodemu.\n${untukTeman.join(' • ')}\n🍰 Total undangan: ${teman.refCount}${ms}`
        }).catch(() => null)

        const hp = happy()
        return m.reply(`*KODE Kamyab Istemal hota hai*\n\n Hadiah untukmu:\n${untukKamu.join(' • ')}\n${hp.aktif ? `\n Jam Bahagia x${hp.mult} ikut dihitung!` : ''}`.trim())
    }

    // ───── dekhein kode sendiri ─────
    const kode = kodeUser(m.sender)
    const hp = happy()
    const h1 = boostReward(c.hadiahPengundang), h2 = boostReward(c.hadiahTeman)
    const milestone = Object.entries(c.milestone || {}).map(([n, r]) => `   ${(user.refCount || 0) >= Number(n) ? '✅' : '🤍'} ${n} undangan: ${teks(r)}`).join('\n')

    await m.reply([
        '*UNDANG TEMAN*',
        '',
        `Kodemu: *${kode}*`,
        `Total undangan: *${user.refCount || 0}/${c.maxUndangan}*`,
        user.refBy ? 'Kamu diundang oleh seseorang' : '',
        '',
        `Istemal ka tareeqa: suruh temanmu ketik\n*${usedPrefix}kodeinvite ${kode}*`,
        '',
        `🎁 Aap sakta hai: ${teks(h1)}`,
        `🎁 Temanmu sakta hai: ${teks(h2)}`,
        '',
        'Bonus milestone:',
        milestone,
        hp.aktif ? `\n Ghanta Bahagia x${hp.mult} on, hadiah dikali ${hp.mult}!` : ''
    ].filter((v) => v !== '' || true).join('\n').replace(/\n{3,}/g, '\n\n'))
}

handler.help = ['invite', 'invite kodeinvite KODE']
handler.tags = ['rpg']
handler.command = ['invite', 'undang', 'kodeinvite', 'pakaikode', 'redeeminvite', 'referral']
handler.exp = 0

export default adapt(handler, { category: 'economy' })
