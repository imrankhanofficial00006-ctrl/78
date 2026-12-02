// cr: Abdul MD
require("./lib/bootstrap.js") // pasang dependency automatic agar abhi nahi maujood hai (panel: cukup klik Start)
require("./lib/ffpath.js").install() // ffmpeg bawaan dakhil hon PATH agar server nahi punya
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  normalizeMessageContent,
  Browsers
} = require('@whiskeysockets/baileys')
require("./lib/quietlog.js").install()
try { require("./settings.js") } catch {}
try { require("./lib/botcustom.js").apply() } catch {}

// ---- Railway Web & Health Server + Referral/Premium Expiry Sweeper ----
try { require("./lib/railway-server.js").startRailwayServer() } catch (e) { console.log('[RAILWAY]', e.message) }
try { require("./lib/backup.js").startAutoBackup(6) } catch {}
setInterval(() => {
  try { require("./lib/premx.js").sweep() } catch {}
  try { require("./lib/subbot.js").sweepExpired() } catch {}
}, 5 * 60 * 1000).unref()

// Banner ANSI sengaja Nahi dicetak di sini dobara — agar dicetak paling atas, dia ketimbun ratusan baris
// log pemuatan plugin aur jadi nahi kelihatan di console panel. Abhi dicetak di startBot(), persis
// pehle prompt number WhatsApp, supaya jadi hal terakhir (paling bawah) jo user dekhein.
// Saringan warning Node jo sirf bikin berisik di console panel (mis. ExperimentalWarning WebSocket/HTTP2)
process.on('warning', (w) => { if (w?.name !== 'ExperimentalWarning') console.warn(w) })
// Respon tez & anti-macet: IPv4 dulu (IPv6 jo buntu bikin request menggantung di VPS/panel) + limit waqt default sab request axios
try { require('dns').setDefaultResultOrder('ipv4first') } catch {}
try { const ax = require('axios'); if (!ax.defaults.timeout) ax.defaults.timeout = 45000 } catch {}
const { Boom } = require('@hapi/boom')
const pino = require('pino')
const readline = require('readline')
const fs = require('fs')
const path = require('path')
const config = require("./config.js")
const { userOf, getGroupInfo } = require("./lib/utils.js")
const { addExp } = require("./lib/db.js")
const { handleAntiLink } = require("./lib/antilink.js")
const { handleParticipants } = require("./lib/groups.js")
const { isBanned, handleAfk, handleBadWord, isMutedFor } = require("./lib/guard.js")
const { startScheduler } = require("./lib/scheduler.js")

const logger = pino({ level: 'silent' })
const pluginDir = path.join(__dirname, 'plugins')
const plugins = new Map()
global.__vanPlugins = () => [...new Set(plugins.values())] // istemal hota hai lib/engine/registry.js (totalfitur2, benefitowner, searchplugin, dst.)
// Modul "hook" (baghair command): passive(ctx) dipanggil ke liye har paigham (return true = hentikan pemrosesan),
// onParticipants(sock, ev) ke liye peristiwa member group, init(sock) waqt bot terhubung (zaroori hai idempoten).
const hooks = []

// ---------- Settings (mode self/public) ----------
const settingsFile = path.join(__dirname, 'settings.json')
const settings = { mode: 'public' }
try {
  Object.assign(settings, JSON.parse(fs.readFileSync(settingsFile, 'utf8')))
} catch {}
const saveSettings = () => fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2))

// ---------- Auto load plugins (rekursif) ----------
function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.name.startsWith('.')) continue
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.name.endsWith('.js')) out.push(full)
  }
  return out
}

function loadPlugins() {
  plugins.clear()
  hooks.length = 0
  if (!fs.existsSync(pluginDir)) fs.mkdirSync(pluginDir, { recursive: true })
  const result = { loaded: 0, failed: [] }
  const cats = require("./lib/categories.js")

  // Tahap 1: muat sab file (category automatic dirapikan lewat lib/categories.js)
  const found = []
  for (const full of walk(pluginDir).sort()) {
    const file = path.relative(pluginDir, full)
    try {
      delete require.cache[require.resolve(full)]
      const plugin = require(full)
      if (plugin && plugin.hook === true && (plugin.passive || plugin.onParticipants || plugin.init)) {
        found.push({ file, full, plugin, hook: true })
        continue
      }
      if (typeof plugin.run !== 'function' || !plugin.command) {
        plog('skip', file, 'format salah (butuh run & command)')
        result.failed.push({ file, error: 'format ghalat hai (butuh run & command)' })
        continue
      }
      plugin.category = cats.canon(plugin.category)
      found.push({ file, full, plugin, hook: false })
    } catch (err) {
      // Error modul native (mis. sharp "Could not load... Possible solutions: ...") panjangnya sakta hai puluhan baris
      // aur isinya path file + saran install — agar ditampilkan apa adanya, console panel jadi bhara hua sampah
      // aur banner/prompt number ketimbun. Di sini cukup 1 baris ringkas; detail lengkapnya disimpan ke file log.
      const fullMsg = String(err?.stack || err?.message || err)
      const firstLine = String(err?.message || err).split('\n')[0].trim()
      const isNative = /\.node\b|invalid ELF header|was compiled against a different|NODE_MODULE_VERSION|Could not load the ["'].*["']\s+module|libvips/i.test(fullMsg)
      plog('fail', file, isNative ? 'modul native tidak kompatibel dengan server ini' : firstLine)
      try {
        fs.mkdirSync(path.join(__dirname, 'logs'), { recursive: true })
        fs.appendFileSync(path.join(__dirname, 'logs', 'plugin-errors.log'), `[${new Date().toISOString()}] ${file}\n${fullMsg}\n\n`)
      } catch {}
      result.failed.push({ file, error: firstLine })
    }
  }

  // Tahap 2: feature asli Abdul MD selalu jeet gaye — feature se engine/ (plugin.__ported = rank) didaftarkan paling akhir
  // aur nahi menimpa command jo ho chuka maujood hai.
  found.sort((a, b) => (a.plugin.__ported || 0) - (b.plugin.__ported || 0) || (a.file < b.file ? -1 : 1))
  for (const { file, full, plugin, hook } of found) {
    if (hook) {
      hooks.push(plugin)
      result.loaded++
      continue
    }
    // catat file asal (nahi ikut ter-enumerate) ke liye .addfitur / .delfitur
    Object.defineProperty(plugin, '__file', { value: full, enumerable: false, configurable: true, writable: true })
    let cmds = (Array.isArray(plugin.command) ? plugin.command : [plugin.command]).map((c) => String(c).toLowerCase())
    // plugin.override = varian terbaik nateeja merge: sengaja MENIMPA command bercabang (play, tiktok, ytmp3, dst.)
    if (plugin.__ported && !plugin.override) {
      cmds = cmds.filter((c) => !plugins.has(c))
      if (!cmds.length) { result.loaded++; continue }
      plugin.command = cmds
    }
    for (const cmd of cmds) plugins.set(cmd, plugin)
    result.loaded++
  }
  const okTxt = pc.teal(`✔ ${result.loaded} plugin dimuat`)
  const failTxt = result.failed.length ? pc.red(`  ✖ ${result.failed.length} gagal`) + pc.dim(' (lihat baris di atas)') : ''
  console.log(`${pc.pink('[PLUGIN]')} ${okTxt}${failTxt}`)
  // Text menu digambar jadi tasveer se plugin.desc -> tarjuma karein di latar belakang (nateeja di-cache, sirf sekali)
  try { require("./lib/i18n.js").translatePlugins([...new Set(plugins.values())]).catch(() => {}) } catch {}
  return result
}


// ---------- Helper ----------
const seen = new Set()

// Paigham "process ho raha hai" nahi zaroorat hai jadi chat: cukup reaksi ⏳. Paigham nakaam ditandai ❌.
const WAIT_RE = /^\s*(⏳|⌛|🔎|🔬)|^\s*(Mengunduh|Mencari|Membuat|Menguji|Mengirim|Memproses|Menghitung|Menyiapkan|Masuk antrian)/i
const FAIL_RE = /^\s*(❌|⚠️)|gagal|tidak ditemukan|tidak bisa|tidak valid|\berror\b|ditolak|kesalahan/i

function getBody(msg) {
  const m = normalizeMessageContent(msg.message)
  if (!m) return ''

  // Tombol interaktif (quick_reply / list): id tombol istemal hota hai sebagai command
  const flow = m.interactiveResponseMessage?.nativeFlowResponseMessage
  if (flow) {
    let id = ''
    try {
      const parsed = typeof flow.paramsJson === 'string' ? JSON.parse(flow.paramsJson || '{}') : flow.paramsJson || {}
      id = parsed.id || parsed.selectedId || parsed.row_id || ''
      // cadangan: cocokkan text tombol ke sath kartu jo dibalas
      if (!id) id = require("./lib/cardreply.js").lookupByLabel(msg, parsed.display_text || m.interactiveResponseMessage?.body?.text) || ''
    } catch (err) {
      console.log('[BTN] paramsJson nahi terbaca:', err.message)
    }
    console.log(`[BTN] tombol ditekan (${flow.name || '?'}): ${id ? id.slice(0, 120) : 'KOSONG, mentah=' + String(flow.paramsJson).slice(0, 200)}`)
    return id
  }
  if (m.templateButtonReplyMessage?.selectedId) return m.templateButtonReplyMessage.selectedId

  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.buttonsResponseMessage?.selectedButtonId ||
    m.listResponseMessage?.singleSelectReply?.selectedRowId ||
    ''
  )
}

const owners = require("./lib/owners.js")
const isOwnerJid = (jid) => owners.isOwner(jid)

function question(text) {
  // Console Pterodactyl sirf menampilkan baris jo diakhiri newline. Prompt readline nahi istemal karein newline,
  // jadi tulisannya nahi pernah muncul aur bot terlihat "stuck". Tulis dulu lewat console.log.
  console.log(text)
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false })
  return new Promise((resolve) =>
    rl.question('\u001b[38;2;127;255;212m❯ \u001b[0m', (answer) => {
      rl.close()
      resolve(answer)
    })
  )
}

// Warna-warni banayein notifikasi pairing (truecolor ANSI, sama seperti kotak number WhatsApp)
const pc = {
  pink: (t) => `\u001b[1;38;2;255;110;199m${t}\u001b[0m`,
  purple: (t) => `\u001b[1;38;2;192;132;252m${t}\u001b[0m`,
  blue: (t) => `\u001b[1;38;2;96;165;250m${t}\u001b[0m`,
  teal: (t) => `\u001b[1;38;2;127;255;212m${t}\u001b[0m`,
  yellow: (t) => `\u001b[1;38;2;251;191;36m${t}\u001b[0m`,
  red: (t) => `\u001b[1;38;2;248;113;113m${t}\u001b[0m`,
  white: (t) => `\u001b[1;38;2;249;250;251m${t}\u001b[0m`,
  dim: (t) => `\u001b[38;2;156;163;175m${t}\u001b[0m`
}
// Log per-plugin seragam: [PLUGIN] <status berwarna> <naam file> — <keterangan>
function plog(kind, file, msg = '') {
  const tag = pc.pink('[PLUGIN]')
  const map = {
    ok: [pc.teal, '✔ dimuat'],
    skip: [pc.yellow, '⚠ dilewati'],
    fail: [pc.red, '✖ gagal']
  }
  const [col, label] = map[kind] || [pc.white, kind]
  console.log(`${tag} ${col(label)} ${pc.purple(file)}${msg ? pc.dim(' — ' + msg) : ''}`)
}

// Kode pairing mein kotak gradasi: har karakter beda warna (pink -> ungu -> biru -> teal)
function pairingBox(code) {
  const pretty = String(code).match(/.{1,4}/g)?.join('-') || String(code)
  const palette = [[255,110,199],[192,132,252],[96,165,250],[127,255,212]]
  const grad = [...pretty].map((ch, i) => {
    if (ch === '-') return pc.dim(ch)
    const t = i / Math.max(1, pretty.length - 1)
    const seg = Math.min(palette.length - 2, Math.floor(t * (palette.length - 1)))
    const f = t * (palette.length - 1) - seg
    const a = palette[seg], b = palette[seg + 1]
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * f))
    return `\u001b[1;38;2;${c[0]};${c[1]};${c[2]}m${ch}\u001b[0m`
  }).join('')
  const title = 'PAIRING CODE'
  const inner = Math.max(title.length, pretty.length) + 4 // lebar isi kotak (baghair border)
  const padTo = (plain) => ' '.repeat(Math.max(0, inner - plain.length))
  const titleLine = '  ' + title + padTo('  ' + title)
  const codeLine = '  ' + grad + ' '.repeat(Math.max(0, inner - 2 - pretty.length))
  const line = (c) => pc.teal('│') + c + pc.teal('│')
  return [
    '',
    pc.teal('╭' + '─'.repeat(inner) + '╮'),
    line(pc.pink(titleLine)),
    line(codeLine),
    pc.teal('╰' + '─'.repeat(inner) + '╯')
  ].join('\n')
}

// Kotak prompt bergaya banayein nanya number WhatsApp di console panel (dipanggil persis pehle sawal()).
function phoneBox(title, hint) {
  const teal = (s) => `\u001b[38;2;127;255;212m${s}\u001b[0m`
  const pink = (s) => `\u001b[38;2;255;110;199m${s}\u001b[0m`
  const dim = (s) => `\u001b[38;2;150;150;150m${s}\u001b[0m`
  const width = Math.max(title.length, hint.length) + 2
  const pad = (s) => s + ' '.repeat(Math.max(0, width - s.length))
  return [
    '',
    teal('╭─' + '─'.repeat(width) + '─╮'),
    teal('│ ') + pink(pad(title)) + teal(' │'),
    teal('│ ') + dim(pad(hint)) + teal(' │'),
    teal('╰─' + '─'.repeat(width) + '─╯')
  ].join('\n')
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// fetchLatestBaileysVersion nahi punya timeout; agar GitHub ahista/diblok panel, bot menggantung diam-diam.
async function getWaVersion() {
  try {
    const res = await Promise.race([
      fetchLatestBaileysVersion(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout 8 second')), 8000))
    ])
    return res.version
  } catch (err) {
    console.log('[BOT] nakaam ambil versi WA terbaru, istemal karein versi bawaan Baileys:', err.message)
    return undefined
  }
}

// Identitas perangkat: Android sirf agar sesi ho chuka terdaftar aur Baileys mendukung Browsers.android
function pickBrowser(state) {
  const web = Browsers.ubuntu ? Browsers.ubuntu('Chrome') : ['Ubuntu', 'Chrome', '20.0.04']
  if (!state?.creds?.registered) return web
  try {
    // Automatic: akun WhatsApp Business (platform 'smba'/'smbi') istemal karein SMB_ANDROID, akun biasa istemal karein Android
    const platform = String(state.creds.platform || '').toLowerCase()
    if (platform.startsWith('smb') && Browsers.SMB_ANDROID) return Browsers.SMB_ANDROID
    if (typeof Browsers.android === 'function') return Browsers.android('13')
  } catch {}
  console.log('[BOT] Baileys ye nahi punya Browsers.android — istemal karein identitas web (view-once nahi akan terkirim ke bot). Upgrade ke 7.0.0-rc14+')
  return web
}

// ---------- Unified Message Processor (Shared by Main Bot & Web-Paired Bots) ----------
// Satu fungsi pemroses paigham ke liye bot bunyadi Aur jadibot (parameter sock = socket jo menerima paigham)
const handleUpsert = async (sock, { messages, type }) => {
  if (type !== 'notify' && type !== 'append') return

  for (const msg of messages) {
    try {
      if (msg.key.remoteJid === 'status@broadcast') continue
      if (!msg.message) continue // peristiwa group/sistem ya paigham jo nakaam didekripsi (diringkas oleh lib/quietlog)
      try { require("./lib/viewonce.js").rememberWAMessage(msg) } catch {} // save karein Sab paigham dakhil hon (store ke liye .vv & getMessage)
      if (type === 'notify') { try { require("./lib/viewonce.js").capture(sock, msg) } catch {}; try { require("./lib/adapter/e9.js").captureViewOnce(sock, msg) } catch {} } // save karein media sekali-dekhein waqt dakhil hon (istemal hota hai .rvo)
      // 'append' = paigham purana/riwayat; sirf tekanan tombol jo abhi bhi naya jo diproses
      const tap = require("./lib/cardreply.js").isTap(msg)
      if (type === 'append' && !(tap && Date.now() / 1000 - Number(msg.messageTimestamp || 0) < 120)) continue
      const seenKey = `${sock.user?.id || "main"}_${msg.key.id}`
      if (seen.has(seenKey)) continue
      seen.add(seenKey)
      if (seen.size > 2000) seen.delete(seen.values().next().value)
      if (tap) console.log(`[RX] balasan tombol diterima (${Object.keys(msg.message).join(',')}) se ${msg.key.participant || msg.key.remoteJid}`)

      const from = msg.key.remoteJid
      const isGroup = from.endsWith('@g.us')
      const sender = isGroup
        ? msg.key.participant || msg.participant
        : msg.key.fromMe
          ? sock.user.id
          : from

      let body = getBody(msg).trim()
      if (tap && !body) console.log('[BTN] balasan tombol diterima tetapi nahi maujood hai perintahnya:', JSON.stringify(msg.message).slice(0, 400))

      // Reply karein kartu interaktif ke sath number/kata (cadangan agar tombol nahi merespons)
      if (body && !body.startsWith(config.prefix)) {
        const viaReply = require("./lib/cardreply.js").resolve(msg, body)
        if (viaReply) {
          console.log(`[BTN] via balasan kartu: "${body}" → ${viaReply.slice(0, 100)}`)
          body = viaReply
        }
      }

      if (isGroup && !msg.key.fromMe && sender) require("./lib/activity.js").count(from, sender)

      // Antidelete + auto-respon group (lib/grouptools.js). Nakaam di sini nahi boleh menghentikan bot.
      let autoStop = false
      try { autoStop = await require("./lib/grouptools.js").observe(sock, msg, { from, sender, isGroup, body, prefix: config.prefix }) } catch (err) { console.log('[GROUPTOOLS]', err.message) }
      if (autoStop) continue

      // Antilink: jalan ke liye sab paigham group (nahi hai sirf command)
      if (isGroup && !msg.key.fromMe && (await handleAntiLink(sock, msg, { from, sender, body, isOwner: isOwnerJid(sender) || owners.isOwnerMsg(msg) }))) continue

      // Antibadword + AFK: jalan ke liye sab paigham, nahi hai sirf command
      if (isGroup && !msg.key.fromMe && (await handleBadWord(sock, msg, { from, sender, body, isOwner: isOwnerJid(sender) || owners.isOwnerMsg(msg) }))) continue
      if (!msg.key.fromMe) await handleAfk(sock, msg, { from, sender, body, prefix: config.prefix })

      // Anti-spam group: sirf check karein info admin jab limit flood terlewati
      if (isGroup && !msg.key.fromMe && sender && require("./lib/antispam.js").enabled(from) && !isOwnerJid(sender) && !owners.isOwnerMsg(msg)) {
        const hit = require("./lib/antispam.js").check(from, sender, msg.key)
        if (hit) {
          const info = await getGroupInfo(sock, from, sender)
          if (!info.isAdmin) {
            if (info.isBotAdmin) for (const k of hit.keys) sock.sendMessage(from, { delete: k }).catch(() => {})
            if (hit.warn) await sock.sendMessage(from, { text: `🚫 @${userOf(sender)} was detected spamming (consecutive paighamat). Meherbani kar ke send paighamat at a normal pace.`, mentions: [sender] })
            continue
          }
        }
      }

      // Hook pasif plugin (anti-tagall, jawab game baghair prefix, dll). Return true = paigham ho chuka ditangani.
      if (hooks.length) {
        const hookCtx = { sock, msg, from, sender, isGroup, body, prefix: config.prefix, config, settings, isOwner: !!msg.key.fromMe || isOwnerJid(sender) || owners.isOwnerMsg(msg) }
        let stop = false
        for (const h of hooks) {
          if (typeof h.passive !== 'function') continue
          try { if (await h.passive(hookCtx)) { stop = true; break } } catch (err) { console.log('[HOOK] passive', h.name, err.message) }
        }
        if (stop) continue
      }

      const isOwner = !!msg.key.fromMe || isOwnerJid(sender) || owners.isOwnerMsg(msg)
      // prefix dinamis (.setprefix) + mode baghair prefix (.prefix off / .noprfx on) — lib/haimiya.js
      const plen = require("./lib/adapter/core.js").prefixLen(body, isOwner, (w) => plugins.has(w))
      if (plen < 0) continue

      const args = body.slice(plen).trim().split(/\s+/)
      let command = (args.shift() || '').toLowerCase()
      if (!command) continue

      const plugin = plugins.get(command)
      if (!plugin) continue

      // Wajib list (.regis on): user abhi nahi terdaftar diminta .list dulu
      if (require("./lib/adapter/core.js").regisBlock(sender, isOwner, command)) {
        await sock.sendMessage(from, { text: `Aap register nahi hain yet. Type *${config.prefix}list* first to use the bot.` }, { quoted: msg }).catch(() => {})
        continue
      }

      // Mode self: sirf owner jo dilayani
      if (settings.mode === 'self' && !isOwner && !(isGroup && require("./lib/adapter/owner.js").isBypass(from))) continue

      // User di-ban & group di-mute (kecuali admin) diabaikan
      if (!isOwner && isBanned(sender)) continue
      if (isGroup && !isOwner && (await isMutedFor(sock, { from, sender, command }))) continue

      const ctx = {
        sock,
        msg,
        from,
        sender,
        isGroup,
        isOwner,
        isPremium: isOwner || (() => { try { return require("./lib/adapter/owner.js").isPremium(sender) } catch { return false } })(),
        body,
        args,
        text: args.join(' '),
        command,
        prefix: config.prefix,
        config,
        settings,
        saveSettings,
        plugins: [...new Set(plugins.values())],
        reloadPlugins: loadPlugins
      }

      // ---- Indikator proses lewat reaksi emoji: ⏳ waqt menunggu, ✅ waqt khatam, ❌ waqt nakaam ----
      const state = { waiting: false, failed: false }
      const react = (emoji) => sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => {})
      ctx.react = (emoji = '⏳') => {
        if (emoji === '⏳') {
          if (state.waiting) return Promise.resolve()
          state.waiting = true
        }
        return react(emoji)
      }
      ctx.reply = (text) => {
        const t = String(text)
        if (WAIT_RE.test(t)) return ctx.react('⏳') // "Download kar raha..." dll nahi bheja gaya sebagai chat
        if (state.waiting && FAIL_RE.test(t.slice(0, 120))) state.failed = true
        return sock.sendMessage(from, { text }, { quoted: msg })
      }
      // command jo berjalan zyada se ±1,2 second automatic diberi ⏳
      const slowTimer = plugin.selfReact ? null : setTimeout(() => ctx.react('⏳'), 1200)

      if (plugin.owner && !isOwner) {
        clearTimeout(slowTimer)
        await ctx.reply(config.mess.only.owner)
        continue
      }

      if ((plugin.group || plugin.admin || plugin.botAdmin) && !isGroup) {
        clearTimeout(slowTimer)
        await ctx.reply(config.mess.only.group)
        continue
      }

      // Plugin jo membaca isAdmin / isBotAdmin / groupMetadata se ctx automatic mendapat info group
      // (sebelumnya sirf plugin ber-flag admin/botAdmin, sehingga swgc/absen/topchat selalu menolak admin).
      const wantsInfo = isGroup && !plugin.admin && !plugin.botAdmin && (plugin.needsInfo || /\b(isAdmin|isBotAdmin|groupMetadata)\b/.test(String(plugin.run)))
      if (wantsInfo) {
        try {
          const info = await getGroupInfo(sock, from, sender)
          ctx.groupMetadata = info.metadata
          ctx.isAdmin = info.isAdmin
          ctx.isBotAdmin = info.isBotAdmin
        } catch (err) {
          console.log('[GROUP] nakaam membaca info group:', err.message)
          ctx.isAdmin = false
          ctx.isBotAdmin = false
        }
      }

      if (plugin.admin || plugin.botAdmin) {
        const info = await getGroupInfo(sock, from, sender)
        if (plugin.admin && !info.isAdmin && !isOwner) {
          clearTimeout(slowTimer)
          await ctx.reply(config.mess.only.admin)
          continue
        }
        if (plugin.botAdmin && !info.isBotAdmin) {
          clearTimeout(slowTimer)
          await ctx.reply(config.mess.only.badmin)
          continue
        }
        ctx.groupMetadata = info.metadata
        ctx.isAdmin = info.isAdmin
        ctx.isBotAdmin = info.isBotAdmin
      }

      // ---- Mode bertahan hidup: tiap feature memakai taqat, balance, aur limit (lib/survival.js) ----
      let spent = null
      try {
        const gate = require("./lib/survival.js").charge({ sender, plugin, command, isOwner, isPremium: require("./lib/adapter/owner.js").isPremium(sender) })
        if (gate.block) { clearTimeout(slowTimer); await ctx.reply(gate.block); continue }
        spent = gate
      } catch (err) { console.log('[SURVIVAL]', err.message) }

      try { require("./lib/cmdstats.js").hit(plugin.name || command, sender) } catch {}
      const player = addExp(sender, 10)
      if (msg.pushName) player.name = msg.pushName
      try {
        const names = [].concat(plugin.command).map((c) => String(c).toLowerCase())
        const richui = require("./lib/richui.js")
        await richui.run(
          {
            t0: Date.now(), name: msg.pushName || '', number: String(sender || '').split('@')[0].split(':')[0], category: plugin.category, command, body: ctx.body,
            title: String(plugin.name || command).replace(/[-_]+/g, ' '), icon: require("./lib/menuicons.js").cmdIcon(plugin, plugin.category),
            plain: !!plugin.plain || names.some((n) => richui.OPTS.plain.has(n)),
            // metadata ke liye panduan & detail eksekusi automatic (lib/uidoc.js)
            desc: plugin.desc || '', usage: plugin.usage || '', aliases: names, isGroup, isOwner,
            owner: !!plugin.owner, admin: !!plugin.admin, group: !!plugin.group, botAdmin: !!plugin.botAdmin,
            groupName: ctx.groupMetadata?.subject || ''
          },
          () => require("./lib/menuflow.js").wrap(ctx, command, () => plugin.run(ctx))
        )
        clearTimeout(slowTimer)
        if (state.waiting) await react(state.failed ? '❌' : '✅')
      } catch (err) {
        clearTimeout(slowTimer)
        console.log(`[ERROR] ${command}:`, err)
        if (spent && spent.refund) spent.refund() // feature nakaam -> biaya dikembalikan
        if (state.waiting) await react('❌')
        const errText = typeof err === 'string' ? err : (err && err.userMessage) ? err.userMessage : config.mess.error.fitur
        await sock.sendMessage(from, { text: errText }, { quoted: msg }).catch(() => {})
      }
    } catch (err) {
      console.log('[ERROR] handler paigham:', err)
    }
  }
}
global.__hmHandleUpsert = handleUpsert

// Attach ALL 3,300+ plugins, UI layers, View-Once (.vv), AutoView & Anti-Ban to ANY paired socket
async function attachFullBot(sock, opts = {}) {
  if (!sock || sock.__abdulFullAttached) return
  sock.__abdulFullAttached = true
  const isMain = !!opts.isMain

  try { require('./lib/vv.js').installViewOnceCache(sock) } catch (e) { console.log('[VV]', e.message) }
  if (isMain) {
    try { require('./lib/autoview.js').installAutoView(sock) } catch (e) { console.log('[AUTOVIEW]', e.message) }
  }

  // Raw send bypass + rich/UI/i18n middleware stack
  sock.__rawSend = sock.sendMessage.bind(sock)
  require("./lib/richfix.js").install(sock)
  require("./lib/thumb.js").install()
  require("./lib/richui.js").install(sock, config)
  global.__mess = config.mess
  global.__prefix = config.prefix
  require("./lib/fmt.js").install(sock)
  await require("./lib/adapter/send.js").install(sock)
  require("./lib/i18n.js").install(sock)
  try { require("./lib/antiban.js").attach(sock) } catch {}

  // Group welcome/leave + hook handlers
  sock.ev.on('group-participants.update', (ev) =>
    handleParticipants(sock, ev).catch((err) => console.log('[ERROR] welcome/leave:', err.message))
  )
  sock.ev.on('group-participants.update', async (ev) => {
    for (const h of hooks) if (typeof h.onParticipants === 'function') { try { await h.onParticipants(sock, ev) } catch (err) { console.log('[HOOK] onParticipants', h.name, err.message) } }
  })

  // Full command & message router (supports ALL commands + fromMe / Message yourself)
  sock.ev.on('messages.upsert', (ev) => handleUpsert(sock, ev))
}
global.__abdulAttachFullBot = attachFullBot

// ---------- Start Main Bot (Unified Web + Env Pairing, Official Random Code & QR) ----------
let mainBootGen = 0
let activeMainSock = null
global.__mainPairState = { status: 'starting', qrDataUrl: null, code: null, phone: null }

async function startBot(pairOpts = {}) {
  const gen = ++mainBootGen
  const isStale = () => gen !== mainBootGen

  // Cleanly close any previous main socket before creating a new one
  if (activeMainSock) {
    try { activeMainSock.ev.removeAllListeners() } catch {}
    try { activeMainSock.end() } catch {}
    activeMainSock = null
  }

  const sessPath = path.join(__dirname, config.sessionDir)
  if (pairOpts.fresh) {
    try { fs.rmSync(sessPath, { recursive: true, force: true }) } catch {}
  }
  fs.mkdirSync(sessPath, { recursive: true })

  console.log('[BOT] membaca sesi & menyiapkan koneksi...')
  const { state, saveCreds } = await useMultiFileAuthState(sessPath)
  if (isStale()) return { ok: false, error: 'Superseded by newer pair request' }

  const version = await getWaVersion()
  if (isStale()) return { ok: false, error: 'Superseded by newer pair request' }

  const sock = makeWASocket({
    ...(version ? { version } : {}),
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 25000,
    defaultQueryTimeoutMs: 60000,
    retryRequestDelayMs: 250,
    getMessage: async (key) => require("./lib/viewonce.js").getStoredWAMessage(key)
  })

  activeMainSock = sock
  global.conn = global.mainSock = sock
  sock.ev.on('creds.update', saveCreds)

  // Attach full bot stack immediately so messages work the instant connection opens
  await attachFullBot(sock, { isMain: true })

  const reqMode = pairOpts.mode || (String(process.env.PAIR_MODE || '').toLowerCase() === 'qr' ? 'qr' : 'code')
  const reqPhone = String(pairOpts.phone || process.env.PAIRING_NUMBER || global.pairingNumber || '').replace(/[^0-9]/g, '')
  global.__mainPairState = {
    status: sock.authState.creds.registered ? 'connecting' : 'initializing',
    qrDataUrl: null,
    code: null,
    phone: reqPhone || null
  }

  let mainCodeRequested = false
  let reconnecting = false
  let resolvePair = null
  const pairPromise = new Promise((r) => { resolvePair = r })
  const pairTimeout = setTimeout(() => {
    if (resolvePair) {
      resolvePair({ ok: false, error: 'WhatsApp server se jawab der se aaya, dobara try karein.' })
      resolvePair = null
    }
  }, 30000)

  const finishPair = (payload) => {
    clearTimeout(pairTimeout)
    if (resolvePair) {
      resolvePair(payload)
      resolvePair = null
    }
  }

  if (sock.authState.creds.registered) {
    finishPair({ ok: true, target: 'main', alreadyLinked: true, phone: reqPhone })
  }

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (isStale()) return

    if (qr && !sock.authState.creds.registered) {
      try {
        const QRCode = require('qrcode')
        global.__mainPairState.qrDataUrl = await QRCode.toDataURL(qr, { width: 320, margin: 2 })
        if (global.__mainPairState.status !== 'waiting_code') {
          global.__mainPairState.status = 'waiting_qr'
        }
      } catch {}

      if (reqMode === 'qr') {
        try {
          console.log('\n📱 [BOT] Scan QR Code (ya Railway Web Portal par scan karein):')
          require('qrcode-terminal').generate(qr, { small: true })
        } catch {}
        finishPair({ ok: true, mode: 'qr', target: 'main', phone: reqPhone, qrDataUrl: global.__mainPairState.qrDataUrl })
      } else if (reqPhone && !mainCodeRequested) {
        mainCodeRequested = true
        global.__mainPairState.status = 'requesting_code'
        console.log(`[BOT] Requesting official random pairing code for ${reqPhone}...`)
        try {
          // OFFICIAL random 8-char pairing code (NO custom string -> never stuck / always responds!)
          const code = await sock.requestPairingCode(reqPhone)
          global.__mainPairState.code = code
          global.__mainPairState.status = 'waiting_code'
          console.log(pairingBox(code))
          console.log(pc.blue('📲 WhatsApp > Linked Devices > Link with phone number > Code: ') + pc.yellow(code))
          finishPair({ ok: true, mode: 'code', target: 'main', phone: reqPhone, pairingCode: code })
        } catch (err) {
          mainCodeRequested = false
          console.log(pc.red('[BOT] ✖ Pairing code error: ') + pc.yellow(err.message))
          finishPair({ ok: false, error: 'Pairing code error: ' + (err?.message || err) })
        }
      } else if (!reqPhone) {
        // No PAIRING_NUMBER env var set — wait cleanly for user to pair via Web Portal!
        global.__mainPairState.status = 'waiting_qr'
        console.log('[BOT] Ready! Apna Railway Web Portal kholein aur Number ya QR se pair karein.')
      }
    }

    if (connection === 'open') {
      global.sock = sock
      const meNum = String(sock.user?.id || '').split(':')[0].split('@')[0]
      global.__mainPairState = { status: 'connected', qrDataUrl: null, code: null, phone: meNum }
      finishPair({ ok: true, target: 'main', alreadyLinked: true, phone: meNum })
      console.log(`[${config.botName}] ✅ Connected as ${sock.user?.id}`)
      startScheduler(sock)
      for (const h of hooks) if (typeof h.init === 'function') Promise.resolve().then(() => h.init(sock)).catch((err) => console.log('[HOOK] init', h.name, err.message))
      require("./lib/voip.js").init(sock).catch(() => {})
      require("./lib/autojoin.js").run(sock).catch((err) => console.log('[AUTOJOIN]', err.message))
      // Restore any previously paired Web Sub-Bots automatically
      setTimeout(() => { try { require("./lib/subbot.js").restoreAll() } catch {} }, 4000)
    }

    if (connection === 'close') {
      if (reconnecting || isStale()) return
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode
      if (code === DisconnectReason.loggedOut || code === 401) {
        global.__mainPairState = { status: 'logged_out', qrDataUrl: null, code: null, phone: null }
        finishPair({ ok: false, error: 'Session logout ho gaya (401). Dobara pair karein.' })
        console.log('[BOT] Session logged out (401). Cleaning session for fresh web pairing...')
        try { fs.rmSync(sessPath, { recursive: true, force: true }) } catch {}
        reconnecting = true
        setTimeout(() => { if (!isStale()) startBot({}) }, 3000)
        return
      }
      const isRestart = code === DisconnectReason.restartRequired || code === 515
      if (isRestart) {
        global.__mainPairState.status = 'logging_in'
      }
      const delay = isRestart ? 1500 : 4000
      console.log(`[BOT] Connection closed (code ${code}), reconnecting in ${delay}ms...`)
      reconnecting = true
      try { sock.ev.removeAllListeners() } catch {}
      setTimeout(() => { if (!isStale()) startBot({}) }, delay)
    }
  })

  return pairPromise
}

// Exposed for Web Pairing Portal: pairs Main Bot directly via Web (Code OR QR)
global.__pairMainViaWeb = async (phone, mode = 'code') => {
  const clean = String(phone || '').replace(/[^0-9]/g, '')
  if (mode === 'code' && (clean.length < 10 || clean.length > 15)) {
    return { ok: false, error: 'Sahi WhatsApp number daalein (country code ke sath, e.g. 923001234567)' }
  }
  return startBot({ phone: clean, mode, fresh: true })
}

// Satu folder session = satu proses. Dua proses sekaligus merusak sesi enkripsi (Bad MAC).
{
  const lockDir = path.join(__dirname, config.sessionDir)
  fs.mkdirSync(lockDir, { recursive: true })
  const lock = require("./lib/singleton.js").acquire(path.join(lockDir, '.bot.pid'))
  if (!lock.ok && !process.env.ALLOW_MULTI) {
    console.log(`\n[STOP] Bot ye ho chuka berjalan di proses lain (PID ${lock.pid}).`)
    console.log('Menjalankan dua bot dengan folder session yang sama merusak enkripsi (error "Bad MAC").')
    console.log(`Hentikan jo purana dulu:  kill ${lock.pid}   (ya pm2 stop all / band karein tab Termux lain)\n`)
    process.exit(1)
  }
}

{
  const code = owners.newClaimCode()
  console.log(`[Owner] Agar bot bilang "sirf ke liye owner" padahal aap owner (ID WhatsApp berupa @lid):`)
  console.log(`[Owner] di CHAT PRIBADI ke bot bhejein:  ${config.prefix}claimowner ${code}   (berlaku 30 minute, sekali istemal karein)`)
}

loadPlugins()
startBot()

process.on('unhandledRejection', (err) => console.log('[unhandledRejection]', err))
process.on('uncaughtException', (err) => console.log('[uncaughtException]', err))