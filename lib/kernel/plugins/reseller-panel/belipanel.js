// cr: Abdul MD
import { recordZan, recordAction, hasPurchased, panelDB } from '../../lib/panel/log.js'

const cfg = () => {
    const c = global.belipanel || global.kurezapanel || {}
    return {
        url: String(c.url || process.env.BELIPANEL_URL || process.env.KUREZAPANEL_URL || 'https://zanspiwptero.shoppanel.my.id').replace(/\/+$/, ''),
        apiKey: String(c.apiKey || process.env.BELIPANEL_API_KEY || process.env.KUREZAPANEL_API_KEY || ''),
        panelUrl: String(c.panelUrl || ''),
        timeoutMs: Number(c.timeoutMs) || 30_000
    }
}

// ───────── HTTP ─────────
async function api(method, path, { body, query } = {}) {
    const { url, apiKey, timeoutMs } = cfg()
    if (!apiKey || /YOUR_API_KEY/i.test(apiKey)) {
        throw 'API key belum diisi. Isi `global.belipanel.apiKey` di config.js (format sk_live_...).'
    }

    const qs = query ? '?' + new URLSearchParams(query).toString() : ''
    let res
    try {
        res = await fetch(`${url}/api/v1/${path}${qs}`, {
            method,
            headers: {
                Authorization: `Bearer ${apiKey}`,
                Accept: 'application/json',
                ...(body ? { 'Content-Type': 'application/json' } : {})
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(timeoutMs)
        })
    } catch (e) {
        throw e?.name === 'TimeoutError' ? 'Server panel terlalu lama merespon, coba lagi nanti.' : `Nakaam menghubungi server panel: ${e?.cause?.code || e?.message || e}`
    }

    const raw = await res.text()
    let json
    try { json = JSON.parse(raw) } catch { json = { raw } }

    if (!res.ok) {
        const msg = json?.message || json?.error || json?.raw?.slice(0, 200) || `HTTP ${res.status}`
        throw `Ditolak server (${res.status}): ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`
    }
    if (json?.success === false || json?.status === false) {
        throw `Nakaam: ${json.message || json.error || 'permintaan tidak berhasil'}`
    }
    return json
}

// ───────── format ─────────
const rp = (n) => (Number.isFinite(Number(n)) ? 'Rp' + Number(n).toLocaleString('id-ID') : String(n ?? '-'))
const pick = (o, ...keys) => { for (const k of keys) if (o?.[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; return undefined }
const unwrap = (j) => j?.data ?? j?.result ?? j
const asList = (j) => {
    const d = unwrap(j)
    if (Array.isArray(d)) return d
    for (const k of ['products', 'orders', 'items', 'list', 'data']) if (Array.isArray(d?.[k])) return d[k]
    return []
}

// field `product` se server sakta hai berupa OBJEK ({ name, type, memory, ... }); mat sampai tercetak "[object Object]"
const prodName = (v) => {
    if (v && typeof v === 'object') return String(v.name ?? v.productId ?? v.id ?? v.title ?? '') || undefined
    return v === undefined || v === null || v === '' ? undefined : String(v)
}
const productOfOrder = (x) => prodName(pick(x, 'product', 'productName', 'productId'))
const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const ownsOrder = (invoice, sender) => {
    const z = panelDB().zan[String(invoice)]
    return !!z?.by && !!numOf(sender) && numOf(z.by) === numOf(sender)
}

const HIDE = new Set(['password', 'apikey', 'api_key', 'token', 'secret'])
// cetak objek apa adanya (baghair asumsi naam field) supaya sab data se server tetap terlihat
function dump(obj, indent = '') {
    if (obj === null || obj === undefined) return ''
    if (typeof obj !== 'object') return `${indent}${obj}`
    const lines = []
    for (const [k, v] of Object.entries(obj)) {
        if (v === null || v === undefined || v === '') continue
        if (typeof v === 'object') {
            lines.push(`${indent}${k}:`)
            lines.push(dump(v, indent + '  '))
        } else {
            lines.push(`${indent}${k}: ${HIDE.has(k.toLowerCase()) && indent ? '••••' : v}`)
        }
    }
    return lines.join('\n')
}

function payInfo(d) {
    const lines = []
    const invoice = pick(d, 'invoice', 'invoiceId', 'orderId', 'trxId', 'id')
    const total = pick(d, 'total', 'totalPayment', 'amount', 'price', 'grossAmount')
    const status = pick(d, 'status', 'paymentStatus')
    const expire = pick(d, 'expiredAt', 'expiresAt', 'expired', 'expiry')
    const payUrl = pick(d, 'paymentUrl', 'payment_url', 'checkoutUrl', 'checkout_url', 'url', 'link')
    if (invoice) lines.push(`🧾 Invoice : *${invoice}*`)
    if (total !== undefined) lines.push(`💰 Total   : *${rp(total)}*`)
    if (status) lines.push(`📌 Status  : ${status}`)
    if (expire) lines.push(`⏳ Expired : ${expire}`)
    if (payUrl) lines.push(`🔗 Bayar   : ${payUrl}`)
    return { text: lines.join('\n'), invoice, qr: pick(d, 'qrUrl', 'qr_url', 'qrImage', 'qrisUrl', 'qris_url', 'qrCode', 'qr') }
}

const HELP = (p, bought = false, isOwner = false) =>
    `*HAIMIYA PANEL PTERODACTYL*\n\n` +
    `${p}belipanel produk\n` +
    `${p}belipanel order <idproduk> <username> <password> <email> [voucher=KODE]\n` +
    `${p}belipanel voucher <kode> <idproduk>\n` +
    `${p}belipanel bayar <invoice>\n` +
    `${p}belipanel detail <invoice>\n` +
    `${p}belipanel orders\n` +
    (bought ? `${p}belipanel garansi\n` : '') +
    (isOwner ? `${p}belipanel cekserver <serverId> [panelUrl]\n` : '') +
    `${p}belipanel renew <serverId> [panelUrl]\n` +
    `${p}belipanel cekrenew <trxId>\n\n` +
    `_Misaal: ${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com_`

// ───────── note lokal (database/store.json -> panel.zan) ─────────
// Sab order/perpanjangan jo lewat bot disimpan lokal (baghair password), jadi riwayat nahi bergantung par server panel.
const statusOf = (d) => pick(d, 'status', 'paymentStatus')
const totalOf = (d) => pick(d, 'total', 'totalPayment', 'amount', 'price', 'grossAmount')
const keep = (type, d, extra = {}) => {
    try {
        const info = payInfo(d)
        const invoice = extra.invoice || info.invoice
        if (!invoice) return
        // owner order = jo pertama membuatnya; check karein/dekhein oleh shakhs lain nahi boleh mengambil alih
        if (panelDB().zan[String(invoice)]?.by) { delete extra.by; delete extra.chat }
        recordZan({ type, invoice, total: totalOf(d), status: statusOf(d), raw: d, ...extra })
    } catch (e) { console.error('[ BELIPANEL ] nakaam catat:', e?.message || e) }
}

// ───────── tombol ─────────
const quick = (text, id) => ({ type: 'reply', text, id })
const copy = (text, code) => ({ type: 'copy', text, code: String(code) })
const listBtn = (text, rows, title = 'Menu') => ({ type: 'list', text, sections: [{ title, rows }] })
// list pilihan banyak: dipecah per 10 baris supaya sab item tetap muncul (nahi hai sirf 10 pertama)
const listSections = (text, groups) => ({
    type: 'list', text,
    sections: groups.flatMap(({ title, rows }) => {
        const out = []
        for (let i = 0; i < rows.length; i += 10) {
            const n = Math.ceil(rows.length / 10)
            out.push({ title: (n > 1 ? `${title} (${Math.floor(i / 10) + 1}/${n})` : title).slice(0, 24), rows: rows.slice(i, i + 10) })
        }
        return out
    })
})

// produk -> { id, name, qeemat, stock, desc, group }; group = id baghair segmen ukuran di belakang ("public-v2-7GB" -> "public-v2")
const productOf = (x) => {
    const id = String(pick(x, 'productId', 'id', 'slug', 'code') ?? '')
    const dash = id.lastIndexOf('-')
    return {
        id, name: String(pick(x, 'name', 'title') || id),
        price: pick(x, 'price', 'harga'), stock: pick(x, 'stock', 'stok'), desc: pick(x, 'description', 'desc', 'deskripsi'),
        group: (dash > 0 ? id.slice(0, dash) : 'lainnya').toLowerCase()
    }
}
const byGroupPrice = (a, b) => a.group.localeCompare(b.group) || (Number(a.price) || 0) - (Number(b.price) || 0) || a.name.localeCompare(b.name, undefined, { numeric: true })
const groupTitle = (g) => g.toUpperCase()
const productLine = (x, i) => `${i + 1}. *${x.name}*\n   ID    : ${x.id}\n   Qeemat : ${rp(x.price)}${x.stock !== undefined ? `\n   Stok  : ${x.stock}` : ''}${x.desc ? `\n   Info  : ${String(x.desc).slice(0, 120)}` : ''}`

// bhejein paigham bertombol; agar nakaam (ya perangkat nahi mendukung), bhejein text + list perintahnya
async function sendBtn(sock, m, jid, body, buttons, image) {
    const base = { text: body, footer: global.namebot || 'Haimiya Panel Pterodactyl', buttons }
    const attempts = image ? [{ ...base, image }, base] : [base]
    for (const o of attempts) {
        try { return await sock.sendButtons(jid || m.chat, o, { quoted: m }) } catch {}
    }
    let extra = ''
    try {
        const { buttonsToText } = await import('../../lib/platform/wa.js')
        extra = buttonsToText(buttons)
    } catch {}
    return sock.sendMessage(jid || m.chat, { text: extra ? `${body}\n\n${extra}` : body }, { quoted: m })
}

// ───────── handler ─────────
let handler = async (m, { sock, text, command, prefix, reply, jid, isOwner }) => {
    const p = prefix || '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    // dipanggil `.belipanel produk ...` -> ctx.command = 'produk'; dipanggil `.belipanel` saja -> madad
    const sub = command === 'belipanel' ? '' : command

    // garansi sirf ke liye jo ho chuka pernah membeli
    const bought = hasPurchased(m.sender, jid)

    if (!sub) {
        const z = `${p}belipanel`
        return sendBtn(sock, m, jid,
            `*HAIMIYA PANEL PTERODACTYL*\n\nPilih menu di bawah. Menu jo butuh data (order, bayar, detail, dst.) akan menampilkan format pengisiannya.`,
            [
                listBtn('📋 Pilih Menu', [
                    { title: '🛍 List Produk', description: 'Dekhein produk aur qeemat', id: `${z} produk` },
                    { title: '🧾 Order Naya', description: 'Format banayein order panel', id: `${z} order` },
                    { title: '💳 Check karein Pembayaran', description: 'Status invoice order', id: `${z} bayar` },
                    { title: '📄 Detail Order', description: 'Data panel baad dibayar', id: `${z} detail` },
                    { title: '📚 Sab Order', description: 'Riwayat order', id: `${z} orders` },
                    ...(bought ? [{ title: '🛡 Link Garansi', description: 'Link klaim garansi', id: `${z} garansi` }] : []),
                    ...(isOwner ? [{ title: '🖥 Check karein Server', description: 'Status server panel', id: `${z} cekserver` }] : []),
                    { title: '🔁 Perpanjang', description: 'Banayein tagihan renew', id: `${z} renew` },
                    { title: '🔎 Check karein Perpanjangan', description: 'Status bayar renew', id: `${z} cekrenew` },
                    { title: '🎟 Check karein Voucher', description: 'Check karein kode diskon', id: `${z} voucher` }
                ], 'Haimiya Panel'),
                quick('🛍 Produk', `${z} produk`),
                quick('📚 Order Saya', `${z} orders`)
            ])
    }

    try {
        switch (sub) {
            case 'produk': {
                const items = asList(await api('GET', 'products')).map(productOf).filter(x => x.id).sort(byGroupPrice)
                if (!items.length) return reply('Abhi nahi maujood hai produk.')

                const groups = [...new Set(items.map(x => x.group))]
                const wanted = args.join(' ').toLowerCase()
                const tg = sock.platform === 'telegram'

                // Telegram: tombol dibatasi, jadi produk dikelompokkan per category (tap category -> list produknya)
                if (tg) {
                    const send = (body, rows) => sock.sendMessage(jid || m.chat, { text: body, _markup: { inline_keyboard: rows } }, { quoted: m })
                    const mine = wanted && groups.includes(wanted) ? items.filter(x => x.group === wanted) : null

                    if (!mine) {
                        const rows = groups.map(g => {
                            const gi = items.filter(x => x.group === g)
                            return [{ text: `${groupTitle(g)} (${gi.length})`, callback_data: `${p}belipanel produk ${g}` }]
                        })
                        rows.push([{ text: '📚 Order Main', callback_data: `${p}belipanel orders` }])
                        return send(`*PRODUK PANEL*\n\n${items.length} produk mein ${groups.length} category. Chunein category:`, rows)
                    }

                    const rows = mine.map(x => [{ text: `${x.name} - ${rp(x.price)}`.slice(0, 56), callback_data: `${p}belipanel paigham ${x.id}` }])
                    rows.push([{ text: '◀ Sab Category', callback_data: `${p}belipanel produk` }, { text: '📚 Order Main', callback_data: `${p}belipanel orders` }])
                    return send(`*PRODUK ${groupTitle(wanted)}* (${mine.length})\n\n${mine.map(productLine).join('\n\n')}\n\nTekan produk di bawah ke liye mendapat format order.`, rows)
                }

                // WhatsApp: sab produk muncul di list pilihan, dipecah per category & per 10 baris
                const shown = wanted && groups.includes(wanted) ? items.filter(x => x.group === wanted) : items
                const body = `*PRODUK PANEL*\n\n${shown.map(productLine).join('\n\n')}\n\nPilih produk di tombol ke liye mendapat format order.`
                const choices = [...new Set(shown.map(x => x.group))].map(g => ({
                    title: groupTitle(g),
                    rows: shown.filter(x => x.group === g).map(x => ({ title: x.name.slice(0, 24), description: x.price !== undefined ? rp(x.price) : '', id: `${p}belipanel paigham ${x.id}` }))
                }))
                return sendBtn(sock, m, jid, body, [listSections('🛒 Pilih Produk', choices), quick('📚 Order Saya', `${p}belipanel orders`)])
            }

            case 'pesan': {
                const id = args.join(' ')
                if (!id) return reply(`Format: ${p}belipanel paigham <idproduk>\nLihat id produk: ${p}belipanel produk`)
                const tpl = `${p}belipanel order ${id} username password email@gmail.com`
                return sendBtn(sock, m, jid,
                    `*ORDER ${id}*\n\nTekan *Salin Format*, lalu badlein:\n• username → naam akun panel\n• password → minimal 8 karakter\n• email → email pembeli\n\n${tpl}`,
                    [copy('📋 Salin Format', tpl), quick('🛍 Produk Lain', `${p}belipanel produk`)])
            }

            case 'order': {
                // id produk boleh memuat spasi (mis. "python-Python 6GB"): 3 kata terakhir = username, password, email
                // voucher opsional lewat token `voucher=KODE` (ya `v=KODE`) di mana saja baad id produk
                const vArg = args.find(a => /^(?:voucher|v)=.+$/i.test(a))
                const voucherCode = vArg ? vArg.split('=').slice(1).join('=').trim().toUpperCase() : ''
                const oargs = vArg ? args.filter(a => a !== vArg) : args
                const [email, password, username] = oargs.slice(-3).reverse()
                const productId = oargs.slice(0, -3).join(' ')
                if (!productId || !username || !password || !email) {
                    return reply(`Format:\n${p}belipanel order <idproduk> <username> <password> <email> [voucher=KODE]\n\nMisaal:\n${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com\n${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com voucher=DISKON50\n\nLihat id produk: ${p}belipanel produk`)
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply('Format email ghalat hai.')
                if (password.length < 8) return reply('Password minimal 8 karakter.')

                // anti-spam: maksimal 3 order abhi nahi dibayar per user mein 1 ghanta (owner bebas)
                if (!isOwner) {
                    const pending = Object.values(panelDB().zan).filter(z => z.type === 'order' && !z.paid && numOf(z.by) === numOf(m.sender) && Date.now() - z.createdAt < 3600_000)
                    if (pending.length >= 3) return reply('Aap abhi bhi punya 3 order jo abhi nahi dibayar. Bayar ya intezar karein 1 ghanta pehle bana raha order naya.')
                }
                const res = await api('POST', 'create-order', { body: { productId, username, password, email, ...(voucherCode ? { voucherCode } : {}) } })
                const d = unwrap(res)
                const info = payInfo(d)
                keep('order', d, { invoice: info.invoice, productId, username, email, by: m.sender, chat: m.chat, status: statusOf(d) || 'pending' })
                const body = `✅ *ORDER Banaya gaya*\n\n${info.text || dump(d)}\n\nProduk   : ${productId}\nUsername : ${username}\nEmail    : ${email}${voucherCode ? `\nVoucher  : ${voucherCode}` : ''}\n\nCek bayar: ${p}belipanel bayar ${info.invoice || '<invoice>'}\n_Sebaiknya delete karein paigham jo berisi password tadi._`

                const buttons = info.invoice
                    ? [quick('💳 Cek Pembayaran', `${p}belipanel bayar ${info.invoice}`), copy('📋 Salin Invoice', info.invoice), quick('📄 Detail Order', `${p}belipanel detail ${info.invoice}`)]
                    : [quick('📚 Order Saya', `${p}belipanel orders`)]
                const qr = String(info.qr || '')
                const image = /^https?:\/\//.test(qr) ? qr : /^data:image\/\w+;base64,/.test(qr) ? Buffer.from(qr.split(',')[1], 'base64') : undefined
                return sendBtn(sock, m, jid, body, buttons, image)
            }

            case 'voucher': {
                const [code, ...rest] = args
                const productId = rest.join(' ')
                if (!code || !productId) {
                    return reply(`Format: ${p}belipanel voucher <kode> <idproduk>\nMisaal: ${p}belipanel voucher DISKON50 public-1GB\n\nLihat id produk: ${p}belipanel produk`)
                }
                const d = unwrap(await api('POST', 'check-voucher', { body: { code: code.toUpperCase(), productId } }))
                const tpl = `${p}belipanel order ${productId} username password email@gmail.com voucher=${code.toUpperCase()}`
                return sendBtn(sock, m, jid,
                    `🎟 *Check karein VOUCHER*\n\nKode   : ${code.toUpperCase()}\nProduk : ${productId}\n\n${dump(d) || 'Voucher valid.'}\n\nPakai waqt order:\n${tpl}`,
                    [copy('📋 Salin Format Order', tpl), quick('🛍 Produk', `${p}belipanel produk`)])
            }

            case 'bayar': {
                if (!args[0]) return reply(`Format: ${p}belipanel bayar <invoice>\nMisaal: ${p}belipanel bayar INV-171829-PUBLIC-1GB`)
                const d = unwrap(await api('GET', `check-payment/${encodeURIComponent(args[0])}`))
                keep('order', d, { invoice: args[0] })
                return sendBtn(sock, m, jid, `*STATUS PEMBAYARAN*\n\n${payInfo(d).text || dump(d)}`,
                    [quick('🔄 Cek Lagi', `${p}belipanel bayar ${args[0]}`), quick('📄 Detail Order', `${p}belipanel detail ${args[0]}`)])
            }

            case 'detail': {
                if (!args[0]) return reply(`Format: ${p}belipanel detail <invoice>`)
                if (!isOwner && !ownsOrder(args[0], m.sender)) return reply('Order nahi mila ya nahi hai milik aap. Check karein list order aap ke sath ' + p + 'belipanel orders')
                const d = unwrap(await api('GET', `order-detail/${encodeURIComponent(args[0])}`))
                keep('order', d, {
                    invoice: args[0], productId: productOfOrder(d), username: pick(d, 'username', 'user'),
                    email: pick(d, 'email'), serverId: pick(d, 'serverId', 'server_id')
                })
                return reply(`*DETAIL ORDER*\n\n${dump(d)}`)
            }

            case 'orders': {
                const all = asList(await api('GET', 'orders'))
                // API mengembalikan Sab order toko; pembeli biasa sirf boleh melihat order miliknya sendiri
                const list = isOwner ? all : all.filter(x => ownsOrder(pick(x, 'invoice', 'invoiceId', 'orderId', 'id'), m.sender))
                if (!list.length) return reply(isOwner ? 'Belum ada order.' : 'Kamu belum punya order. Mulai dengan ' + p + 'belipanel produk')
                for (const x of list) {
                    keep('order', x, {
                        invoice: pick(x, 'invoice', 'invoiceId', 'orderId', 'id'), productId: productOfOrder(x),
                        username: pick(x, 'username', 'user'), email: pick(x, 'email')
                    })
                }
                const rows = list.slice(0, 30).map((x, i) => {
                    const inv = pick(x, 'invoice', 'invoiceId', 'orderId', 'id')
                    const st = pick(x, 'status', 'paymentStatus')
                    const pr = productOfOrder(x)
                    const tot = pick(x, 'total', 'amount', 'price')
                    return `${i + 1}. ${inv}${pr ? ` — ${pr}` : ''}${tot !== undefined ? ` — ${rp(tot)}` : ''}${st ? ` [${st}]` : ''}`
                })
                // WhatsApp: 30 order terbaru semuanya dakhil hon list pilihan; Telegram: 10 terbaru (tombol inline)
                const choices = list.slice(0, sock.platform === 'telegram' ? 10 : 30).map(x => {
                    const inv = pick(x, 'invoice', 'invoiceId', 'orderId', 'id')
                    return { title: String(inv).slice(0, 24), description: [productOfOrder(x), pick(x, 'status', 'paymentStatus')].filter(Boolean).join(' · '), id: `${p}belipanel detail ${inv}` }
                })
                return sendBtn(sock, m, jid, `*List ORDER* (${list.length})\n\n${rows.join('\n')}${list.length > 30 ? `\n\n_menampilkan 30 terbaru dari ${list.length}_` : ''}`,
                    [listSections('📄 Lihat Detail', [{ title: 'Order terbaru', rows: choices }]), quick('🛍 Produk', `${p}belipanel produk`)])
            }

            case 'garansi': {
                if (!bought) return reply('Link garansi sirf tersedia ke liye jo ho chuka pernah membeli.')
                const d = unwrap(await api('GET', 'warranty-link'))
                const link = typeof d === 'string' ? d : pick(d, 'link', 'url', 'warrantyLink')
                return reply(`*LINK GARANSI*\n\n${link || dump(d)}`)
            }

            case 'cekserver': {
                if (!isOwner) return reply(global.mess?.owner || 'Fitur ini khusus owner.')
                const [serverId, panelArg] = args
                const panelUrl = panelArg || cfg().panelUrl
                if (!serverId) return reply(`Format: ${p}belipanel cekserver <serverId> [panelUrl]\nMisaal: ${p}belipanel cekserver 123 https://panel.misaal.com`)
                if (!panelUrl) return reply('Sertakan panelUrl, ya isi `global.belipanel.panelUrl` di config.js.')
                const d = unwrap(await api('GET', `check-server/${encodeURIComponent(serverId)}`, { query: { panelUrl } }))
                recordAction({ action: 'zan_cekserver', server: 0, target: serverId, by: String(m.sender || '').split('@')[0], byRole: 'bot', ok: true, data: { panelUrl, result: d } })
                return reply(`*INFO SERVER ${serverId}*\n\n${dump(d)}`)
            }

            case 'renew': {
                const [serverId, panelArg] = args
                const panelUrl = panelArg || cfg().panelUrl
                if (!/^\d+$/.test(serverId || '')) return reply(`Format: ${p}belipanel renew <serverId> [panelUrl]\nMisaal: ${p}belipanel renew 123 https://panel.misaal.com`)
                if (!panelUrl) return reply('Sertakan panelUrl, ya isi `global.belipanel.panelUrl` di config.js.')
                const d = unwrap(await api('POST', 'create-renewal', { body: { serverId: Number(serverId), panelUrl } }))
                const info = payInfo(d)
                keep('renew', d, { invoice: info.invoice, serverId, panelUrl, by: m.sender, chat: m.chat, status: statusOf(d) || 'pending' })
                const body = `🔁 *PERPANJANGAN Banaya gaya*\n\n${info.text || dump(d)}\n\nServer: ${serverId}\nCek bayar: ${p}belipanel cekrenew ${info.invoice || '<trxId>'}`
                const qr = String(info.qr || '')
                return sendBtn(sock, m, jid, body,
                    info.invoice ? [quick('🔄 Cek Perpanjangan', `${p}belipanel cekrenew ${info.invoice}`), copy('📋 Salin ID', info.invoice)] : [quick('📚 Order Saya', `${p}belipanel orders`)],
                    /^https?:\/\//.test(qr) ? qr : undefined)
            }

            case 'cekrenew': {
                if (!args[0]) return reply(`Format: ${p}belipanel cekrenew <trxId>\nMisaal: ${p}belipanel cekrenew TRX-RENEW-123456`)
                const d = unwrap(await api('GET', `check-renewal-payment/${encodeURIComponent(args[0])}`))
                keep('renew', d, { invoice: args[0] })
                return sendBtn(sock, m, jid, `*STATUS PERPANJANGAN*\n\n${payInfo(d).text || dump(d)}`, [quick('🔄 Cek Lagi', `${p}belipanel cekrenew ${args[0]}`)])
            }

            default:
                return reply(HELP(p, bought, isOwner))
        }
    } catch (e) {
        return reply(typeof e === 'string' ? `⚠️ ${e}` : `⚠️ Terjadi error: ${e?.message || e}`)
    }
}

handler.command = [
  'belipanel', 'pesan', 'produk', 'order', 'bayar', 'detail', 'orders', 'garansi', 'cekserver',
  'renew', 'cekrenew', 'voucher'
]
handler.help = ['belipanel']
handler.tags = ['reseller-panel']
// handler.owner delete kiya gaya: feature ye publik ke liye pembeli (cekserver tetap dicek owner di mein handler)

export default handler
