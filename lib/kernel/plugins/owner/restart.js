// cr: Abdul MD
import fs from 'fs'
import os from 'os'
import path from 'path'
import { spawn } from 'child_process'
import { saveDB } from '../../lib/core/system.js'
import { sleep } from '../../lib/core/system.js'

// ───────── settings ─────────
// Tempat menyimpan info "bot barusan di-restart" supaya paigham sakta hai diedit baad online dobara.
const MARKER = './database/kernel/runtime/restart.json'

// Check karein folder sakta hai ditulis; agar nahi, koshish karein chmod lalu banayein ulang folder (isi purana disimpan di <naam>.old-<waqt>).
// Ditulis lokal di sini supaya plugin ye tetap jalan walau core-system.js abhi nahi diperbarui.
function ensureWritableDir(dir) {
    const ok = () => {
        try {
            fs.mkdirSync(dir, { recursive: true })
            const probe = path.join(dir, `.w${process.pid}`)
            fs.writeFileSync(probe, '1')
            fs.unlinkSync(probe)
            return true
        } catch { return false }
    }
    if (ok()) return true
    try { fs.chmodSync(dir, 0o777) } catch {}
    if (ok()) return true
    try {
        const backup = `${dir}.old-${Date.now()}`
        fs.renameSync(dir, backup)
        fs.mkdirSync(dir, { recursive: true })
        for (const f of fs.readdirSync(backup)) {
            try { fs.cpSync(path.join(backup, f), path.join(dir, f), { recursive: true }) } catch {}
        }
        return ok()
    } catch { return false }
}

// Cadangan agar folder database nahi sakta hai ditulis (istemal hota hai bersama MARKER).
const MARKER_FALLBACK = path.join(os.tmpdir(), 'haimiya-restart.json')

// Tulis info restart; agar folder database ditolak, istemal karein folder sementara.
function writeMarker(info) {
    const json = JSON.stringify(info)
    try {
        ensureWritableDir('./database/kernel/runtime')
        fs.writeFileSync(MARKER, json)
        return
    } catch (e) {
        console.error('[RESTART] Marker di database nakaam, istemal karein folder sementara:', e.message)
    }
    try { fs.writeFileSync(MARKER_FALLBACK, json) } catch (e) {
        // tetap aage barhein restart; sirf paigham "online dobara" jo nahi akan diedit
        console.error('[RESTART] Marker cadangan bhi nakaam:', e.message)
    }
}

// Baca marker se lokasi bunyadi, lalu cadangan.
function readMarker() {
    for (const file of [MARKER, MARKER_FALLBACK]) {
        try {
            const info = JSON.parse(fs.readFileSync(file, 'utf8'))
            try { fs.unlinkSync(file) } catch {}
            return info
        } catch {}
    }
    return null
}

// Info restart jo zyada tua se ye dianggap basi aur diabaikan.
const MARKER_TTL = 5 * 60 * 1000

// Jeda pehle proses dimatikan, supaya paigham, database, aur session sempat tertulis.
const FLUSH_DELAY = 1500

// Jeda baad koneksi terbuka pehle kabar "online dobara" bheja gaya
// (index.js bhi menunggu 5 second pehle bhej raha notifikasi tersambung).
const READY_DELAY = 5500

// Limit waqt menunggu bot tersambung wapis.
const READY_TIMEOUT = 3 * 60 * 1000

// Cara restart bhara hua. Sakta hai tabdeel kiya gaya lewat config.js: global.restartMode = 'auto' | 'exit' | 'spawn'
//  - exit  : proses dimatikan, lalu dihidupkan dobara oleh pengelolanya (panel, pm2, docker).
//  - spawn : proses menjalankan salinan dirinya sendiri lalu mati (VPS, Termux, terminal biasa).
//  - auto  : chunein sendiri sesuai lingkungan.

// id paigham command restart jo ho chuka diproses; mencegah paigham jo terkirim ulang
// baad bot menyala dobara memicu restart berulang.
global.__restartHandled ||= new Set()

let restarting = false

// ───────── helper ─────────
function pickMethod() {
    const forced = String(global.restartMode || 'auto').toLowerCase()
    if (forced === 'exit' || forced === 'spawn') return forced

    const managed =
        'pm_id' in process.env ||          // pm2
        !!process.env.P_SERVER_UUID ||     // Pterodactyl
        !!process.env.DYNO ||              // Heroku
        fs.existsSync('/.dockerenv')       // Docker

    return managed ? 'exit' : 'spawn'
}

async function relaunch() {
    const method = pickMethod()
    console.log(`[RESTART] Merestart bot (metode: ${method})`)

    if (method === 'spawn') {
        const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], {
            cwd: process.cwd(),
            env: process.env,
            detached: true,
            stdio: 'inherit'
        })

        // pastikan proses naya sahi-sahi jalan pehle jo purana dimatikan
        await new Promise((resolve, reject) => {
            child.once('spawn', resolve)
            child.once('error', reject)
        })

        child.unref()
        process.exit(0)
    }

    // kode non-nol supaya pengelola proses menganggapnya zaroorat hai dinyalakan ulang
    process.exit(1)
}

// Intezar karein bot tersambung dobara, lalu edit paigham "Merestart..." jadi kabar online.
async function announceOnline(info, previous = null) {
    const deadline = Date.now() + READY_TIMEOUT

    while (Date.now() < deadline) {
        const sock = global.sock
        const open = sock && sock !== previous && (sock.ws?.isOpen ?? !!sock.user)

        if (open) {
            await sleep(READY_DELAY)
            if (global.sock !== sock) continue

            const took = ((Date.now() - info.at) / 1000).toFixed(1)
            const text = `Bot ho chuka online dobara (${took} second).`

            try {
                if (info.key) await sock.sendMessage(info.jid, { text, edit: info.key })
                else await sock.sendMessage(info.jid, { text })
            } catch {
                try { await sock.sendMessage(info.jid, { text }) } catch {}
            }
            return
        }

        await sleep(1500)
    }
}

// ───────── baad bot menyala se restart ─────────
// Dijalankan waqt plugin dimuat: agar maujood hai info restart jo abhi bhi naya, kabari chat pemicunya.
;(function resumeAfterRestart() {
    const info = readMarker()
    if (!info || !info.jid || Date.now() - info.at > MARKER_TTL) return
    if (info.id) global.__restartHandled.add(info.id)

    announceOnline(info).catch(e => console.error('[RESTART]', e.message))
})()

// ───────── plugin ─────────
let handler = async (m, { sock, jid, text, reply, example }) => {
    const id = m.id || m.key?.id
    if (id && global.__restartHandled.has(id)) return // paigham purana jo terkirim ulang

    if (restarting) return reply('Restart abhi bhi berjalan, thora intezar karein.')

    const arg = (text || '').trim().toLowerCase()
    const soft = ['soft', 'reconnect'].includes(arg)
    if (arg && !soft && arg !== 'hard') return example('soft  (kosongkan untuk restart penuh)')

    restarting = true
    if (id) global.__restartHandled.add(id)

    const sent = await reply(soft ? 'Menyambungkan ulang koneksi...' : 'Merestart bot...')
    const info = { jid, key: sent?.key, id, at: Date.now(), mode: soft ? 'soft' : 'full' }

    try {
        if (soft) {
            // putus koneksi; index.js automatic menyambung ulang mein beberapa second
            sock.end(new Error('restart soft'))
            announceOnline(info, sock).finally(() => { restarting = false })
            return
        }

        writeMarker(info)
        try { saveDB(global.kdb) } catch {}

        await sleep(FLUSH_DELAY)
        await relaunch()
    } catch (e) {
        restarting = false
        try { fs.unlinkSync(MARKER) } catch {}
        try { fs.unlinkSync(MARKER_FALLBACK) } catch {}
        console.error('[RESTART]', e)
        await sock.sendMessage(jid, { text: `Nakaam restart: ${e.message}`, ...(sent?.key ? { edit: sent.key } : {}) }).catch(() => null)
    }
}

handler.command = ['restart']
handler.tags = ['owner']
handler.owner = true

export default handler
