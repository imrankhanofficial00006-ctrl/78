// cr: Abdul MD
// lib/subbot.js — Unified Full-Power Multi-Device Sub-Bot Manager (Official Random Code + QR + Full 7,100+ Commands)
'use strict'

const fs = require('fs')
const path = require('path')
const pino = require('pino')
const QRCode = require('qrcode')
const referral = require('./referral.js')
const forcejoin = require('./forcejoin.js')

const SESSIONS_ROOT = path.join(__dirname, '..', 'sessions', 'subbots')
const silentLogger = pino({ level: 'silent' })
const activeSockets = new Map() // ownerId -> { sock, phone, dir, status, qrDataUrl, pairingCode, connectedAt, retries, stopped }

function cleanPhone(raw) {
  return String(raw || '').replace(/\D/g, '')
}

function getStatus(ownerId) {
  const id = referral.normId(ownerId)
  const e = activeSockets.get(id)
  if (!e) return { status: 'idle' }
  return {
    status: e.status,
    phone: e.phone,
    pairingCode: e.pairingCode || null,
    qrDataUrl: e.qrDataUrl || null,
    connectedAt: e.connectedAt || null
  }
}

function stopSession(ownerId, reason = '', deleteFiles = true) {
  const id = referral.normId(ownerId)
  const entry = activeSockets.get(id)
  if (!entry) return false
  entry.stopped = true
  try { entry.sock?.ev?.removeAllListeners?.() } catch {}
  try { entry.sock?.end?.() } catch {}
  if (deleteFiles) {
    try { if (entry.dir && fs.existsSync(entry.dir)) fs.rmSync(entry.dir, { recursive: true, force: true }) } catch {}
  }
  activeSockets.delete(id)
  referral.markDisconnected(id)
  if (reason && global.sock) {
    global.sock.sendMessage(referral.toJid(id), { text: reason }).catch(() => {})
  }
  return true
}

async function openSubSocket(ownerId, phone, sessDir, mode, mainSock, isReconnect = false) {
  const {
    default: makeWASocket,
    useMultiFileAuthState,
    makeCacheableSignalKeyStore,
    DisconnectReason,
    fetchLatestBaileysVersion,
    Browsers
  } = require('@whiskeysockets/baileys')

  fs.mkdirSync(sessDir, { recursive: true })
  const { state, saveCreds } = await useMultiFileAuthState(sessDir)

  let version
  try { version = (await fetchLatestBaileysVersion()).version } catch {}

  const subSock = makeWASocket({
    ...(version ? { version } : {}),
    logger: silentLogger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, silentLogger)
    },
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 25000,
    defaultQueryTimeoutMs: 60000,
    retryRequestDelayMs: 250,
    getMessage: async (key) => require('./viewonce.js').getStoredWAMessage(key)
  })

  subSock.ev.on('creds.update', saveCreds)

  // MERGED FULL BOT: Attach ALL 3,300+ plugins, UI, .vv, Anti-Ban & fromMe response handler!
  if (typeof global.__abdulAttachFullBot === 'function') {
    await global.__abdulAttachFullBot(subSock, { isMain: false })
  }

  let entry = activeSockets.get(ownerId)
  if (!entry) {
    entry = {
      sock: subSock,
      phone,
      dir: sessDir,
      status: isReconnect ? 'logging_in' : 'initializing',
      qrDataUrl: null,
      pairingCode: null,
      connectedAt: null,
      retries: 0,
      stopped: false
    }
    activeSockets.set(ownerId, entry)
  } else {
    entry.sock = subSock
    if (isReconnect) entry.status = 'logging_in'
  }

  let codeRequested = false
  let resolveInitial = null
  const initialPromise = new Promise((res) => { resolveInitial = res })
  const initialTimeout = setTimeout(() => {
    if (resolveInitial) {
      resolveInitial({ ok: false, error: 'WhatsApp server se jawab der se aaya, dobara try karein.' })
      resolveInitial = null
    }
  }, 30000)

  const finishInitial = (payload) => {
    clearTimeout(initialTimeout)
    if (resolveInitial) {
      resolveInitial(payload)
      resolveInitial = null
    }
  }

  subSock.ev.on('connection.update', async (upd) => {
    if (entry.stopped) return
    const { connection, lastDisconnect, qr } = upd

    if (qr && !state.creds.registered) {
      try {
        entry.qrDataUrl = await QRCode.toDataURL(qr, { width: 320, margin: 2 })
      } catch {}

      if (mode === 'qr') {
        entry.status = 'waiting_qr'
        finishInitial({ ok: true, mode: 'qr', target: 'sub', phone, qrDataUrl: entry.qrDataUrl, connectDays: referral.cfg().connectDays })
      } else if (mode === 'code' && !codeRequested && !isReconnect) {
        codeRequested = true
        entry.status = 'requesting_code'
        try {
          // OFFICIAL random 8-char WhatsApp pairing code (NO custom string!)
          const code = await subSock.requestPairingCode(phone)
          entry.pairingCode = code
          entry.status = 'waiting_code'
          console.log(`[SUBBOT:${phone}] Official random pairing code generated: ${code}`)
          finishInitial({ ok: true, mode: 'code', target: 'sub', phone, pairingCode: code, connectDays: referral.cfg().connectDays })
        } catch (err) {
          finishInitial({ ok: false, error: 'Pairing code nahi ban saka: ' + (err?.message || err) })
        }
      }
    }

    if (connection === 'open') {
      entry.status = 'connected'
      entry.qrDataUrl = null
      entry.pairingCode = null
      entry.retries = 0
      entry.connectedAt = Date.now()
      referral.markConnected(ownerId)

      console.log(`[SUBBOT:${phone}] ✅ Connected & Full Bot Active!`)
      finishInitial({ ok: true, mode, target: 'sub', phone, alreadyLinked: true, connectDays: referral.cfg().connectDays })

      // Automatically follow configured channels & join configured groups
      forcejoin.applyToSocket(subSock).catch(() => {})

      const c = referral.cfg()
      const notifySock = mainSock || global.sock
      if (notifySock && !isReconnect) {
        notifySock.sendMessage(referral.toJid(ownerId), {
          text: [
            '╭───「 ✅ *WHATSAPP CONNECT HO GAYA!* 」───╮',
            `│ ▸ *Number* : +${phone}`,
            `│ ▸ *Status* : Connected (Full Abdul MD Bot ⚡)`,
            `│ ▸ *Shield* : Anti-Call & Anti-Ban Active 🛡️`,
            `│ ▸ *Rule*   : *${c.connectDays} din* connected rahein taake referral VALID ho jaye!`,
            '╰────────────────────────────────────────╯',
            '_Ab aap apne WhatsApp mein *.menu*, *.ping*, *.vv*, *.htmlgames* sab chala sakte hain!_'
          ].join('\n')
        }).catch(() => {})
      }
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode
      const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401
      const isRestartReq = statusCode === DisconnectReason.restartRequired || statusCode === 515

      if (isLoggedOut) {
        finishInitial({ ok: false, error: 'Session logout ho gaya. Dobara pair karein.' })
        stopSession(ownerId, '🔌 Aap ka WhatsApp disconnect ho gaya hai. Agar 2 din poore nahi hue thay to referral abhi pending rahega.', true)
        return
      }

      if (!entry.stopped && (isRestartReq || entry.retries < 6)) {
        entry.retries = isRestartReq ? 0 : (entry.retries + 1)
        entry.status = 'logging_in'
        const delay = isRestartReq ? 1500 : Math.min(10000, 2000 * entry.retries)
        console.log(`[SUBBOT:${phone}] Reconnecting (code ${statusCode}, restartReq=${isRestartReq}) in ${delay}ms...`)
        try { subSock.ev.removeAllListeners() } catch {}
        try { subSock.end() } catch {}
        setTimeout(() => {
          if (!entry.stopped) {
            openSubSocket(ownerId, phone, sessDir, mode, mainSock, true).catch(() => {})
          }
        }, delay)
      } else {
        finishInitial({ ok: false, error: 'Connection band ho gaya (code ' + statusCode + '). Dobara try karein.' })
        stopSession(ownerId, '', false)
      }
    }
  })

  return initialPromise
}

async function startConnect(ownerJid, rawPhone, mainSock, opts = {}) {
  const mode = opts.mode === 'qr' ? 'qr' : 'code'
  const ownerId = referral.normId(ownerJid)
  const phone = cleanPhone(rawPhone) || cleanPhone(ownerId.split('@')[0])
  if (mode === 'code' && (phone.length < 10 || phone.length > 15)) {
    return { ok: false, error: 'Sahi WhatsApp number likhein (country code ke sath, baghair +). Example: 923001234567' }
  }

  if (activeSockets.has(ownerId)) {
    stopSession(ownerId, '', true)
  }
  const sessDir = path.join(SESSIONS_ROOT, phone || ('qr_' + Date.now()))
  if (fs.existsSync(sessDir)) {
    try { fs.rmSync(sessDir, { recursive: true, force: true }) } catch {}
  }

  return openSubSocket(ownerId, phone, sessDir, mode, mainSock, false)
}

// Auto-restore already registered sub-bot sessions after Railway restart
function restoreAll() {
  try {
    if (!fs.existsSync(SESSIONS_ROOT)) return
    const dirs = fs.readdirSync(SESSIONS_ROOT)
    for (const d of dirs) {
      const full = path.join(SESSIONS_ROOT, d)
      const credsFile = path.join(full, 'creds.json')
      if (!fs.existsSync(credsFile)) continue
      try {
        const creds = JSON.parse(fs.readFileSync(credsFile, 'utf8'))
        if (!creds.registered) continue
        const phone = cleanPhone(d)
        if (!phone) continue
        const ownerId = referral.normId(`${phone}@s.whatsapp.net`)
        if (activeSockets.has(ownerId)) continue
        console.log(`[SUBBOT] Auto-restoring paired bot session: +${phone}`)
        openSubSocket(ownerId, phone, full, 'code', global.sock, true).catch(() => {})
      } catch {}
    }
  } catch (e) {
    console.log('[SUBBOT] restoreAll warning:', e.message)
  }
}

function activeCount() {
  let n = 0
  for (const e of activeSockets.values()) if (e.status === 'connected') n++
  return n
}

function sweepExpired() {
  referral.sweepValidations(global.sock)
}

module.exports = { startConnect, stopSession, getStatus, activeCount, sweepExpired, restoreAll, activeSockets }
