// cr: Abdul MD
// sticker/stickerreply — satu file: metadata + kode feature (gabungan se engine8/plugins/sticker/stickerreply.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "stickerreply",
  "command": [
    "stickerreply",
    "stcreply",
    "sreply",
    "replysticker",
    "stickerannot"
  ],
  "category": "sticker",
  "desc": "Tempelkan stiker ke sebuah Message (sticker annotation)",
  "usage": ".stickerreply [--quote] | .stickerreply set | .stickerreply del",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/stickerreply", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stickerreply.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { prepareWAMessageMedia } = require("@whiskeysockets/baileys");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { createStickerFromImage, createStickerFromVideo } = require("../../lib/ext/src/lib/haimiya-exif.e8.js");
  
  // AssociationType.STICKER_ANNOTATION di WAProto Baileys terbaru.
  // Istemal hota hai number langsung supaya nahi error di fork jo enum-nya abhi nahi maujood hai.
  const STICKER_ANNOTATION = 11
  const MAX_VIDEO_SECONDS = 10
  
  const pluginConfig = {
      name: 'stickerreply',
      alias: ['stcreply', 'sreply', 'replysticker', 'stickerannot'],
      category: 'sticker',
      description: 'Tempelkan stiker ke sebuah paigham (sticker annotation)',
      usage: '.stickerreply [--quote] | .stickerreply set | .stickerreply del',
      example: '.stickerreply set\n.stickerreply\n.stickerreply --quote',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const DIR = path.join(process.cwd(), 'database', 'stickerreply')
  const META_FILE = path.join(DIR, 'meta.json')
  
  function loadMeta() {
      try {
          return JSON.parse(fs.readFileSync(META_FILE, 'utf-8'))
      } catch {
          return {}
      }
  }
  
  function saveMeta(meta) {
      fs.mkdirSync(DIR, { recursive: true })
      fs.writeFileSync(META_FILE, JSON.stringify(meta, null, 2))
  }
  
  function stickerFile(number) {
      return path.join(DIR, `${number}.bin`)
  }
  
  function userError(message) {
      return Object.assign(new Error(message), { userMessage: message })
  }
  
  function buildUsage(m) {
      const p = m.prefix || '.'
      const c = m.command || 'stickerreply'
      return (
          `STICKER REPLY\n\n` +
          `Menempelkan stiker ke sebuah paigham.\n\n` +
          `Cara 1 (stiker tersimpan):\n` +
          `1. Reply sebuah stiker, ketik ${p}${c} set\n` +
          `2. Paigham ko reply karein target, ketik ${p}${c}\n\n` +
          `Cara 2 (langsung se media):\n` +
          `Paigham ko reply karein target, bhejein tasveer/video (maks ${MAX_VIDEO_SECONDS} second) ke sath caption ${p}${c}\n\n` +
          `Opsi:\n` +
          `--quote ya -q : stiker bhi tampil sebagai reply (quote) ke paigham target\n\n` +
          `Delete karein stiker tersimpan: ${p}${c} del`
      )
  }
  
  // Key paigham induk. Dibangun ulang se m.chat supaya nahi membawa
  // remoteJid/participant khali ya berbentuk LID se serializer.
  function buildParentKey(m) {
      const q = m.quoted
      const fromMe = !!q.key?.fromMe || (!!q.sender && q.sender === m.botJid)
      const key = {
          remoteJid: m.chat,
          fromMe,
          id: q.id || q.key?.id
      }
      if (m.isGroup && q.sender) key.participant = q.sender
      return key
  }
  
  async function resolveSticker(m, number, botConfig) {
      const packname = botConfig?.sticker?.packname || botConfig?.bot?.name || 'Abdul MD'
      const author = botConfig?.sticker?.author || botConfig?.owner?.name || 'Bot'
  
      if (m.isImage) {
          const buf = await m.download()
          if (!buf?.length) throw userError('Gagal mengunduh gambar.')
          const webp = await createStickerFromImage(buf, { packname, author })
          return { buffer: webp, mimetype: 'image/webp', isAnimated: false, isLottie: false }
      }
  
      if (m.isVideo) {
          if ((m.seconds || 0) > MAX_VIDEO_SECONDS) {
              throw userError(`Video terlalu panjang. Maksimal ${MAX_VIDEO_SECONDS} second.`)
          }
          const buf = await m.download()
          if (!buf?.length) throw userError('Gagal mengunduh video.')
          const webp = await createStickerFromVideo(buf, { packname, author })
          return { buffer: webp, mimetype: 'image/webp', isAnimated: true, isLottie: false }
      }
  
      const meta = loadMeta()[number]
      const file = stickerFile(number)
      if (meta && fs.existsSync(file)) {
          return {
              buffer: fs.readFileSync(file),
              mimetype: meta.mimetype || 'image/webp',
              isAnimated: !!meta.isAnimated,
              isLottie: !!meta.isLottie
          }
      }
      return null
  }
  
  // Upload stiker naya ke server WhatsApp. Nahi memakai ulang url/mediaKey
  // stiker purana, jadi nahi bergantung par masa berlaku media (parameter oe=).
  async function buildStickerMessage(sock, sticker) {
      const media = await prepareWAMessageMedia(
          { sticker: sticker.buffer, mimetype: sticker.mimetype },
          { upload: sock.waUploadToServer }
      )
      const msg = media.stickerMessage
      msg.mimetype = sticker.mimetype
      msg.width = 512
      msg.height = 512
      msg.isAnimated = !!sticker.isAnimated
      if (sticker.isLottie) msg.isLottie = true
      return msg
  }
  
  async function handler(m, { sock, config: botConfig }) {
      const args = m.args || []
      const sub = (args[0] || '').toLowerCase()
      const number = String(m.senderNumber || '').replace(/\D/g, '')
      const p = m.prefix || '.'
      const c = m.command || 'stickerreply'
  
      try {
          if (sub === 'set') {
              if (!m.quoted?.isSticker) {
                  return m.reply(`Reply sebuah stiker ke sath ${p}${c} set ke liye menyimpannya.`)
              }
              const buf = await m.quoted.download()
              if (!buf?.length) return m.reply('Nakaam download kar raha stiker.')
  
              const sm = m.quoted.message?.stickerMessage || {}
              fs.mkdirSync(DIR, { recursive: true })
              fs.writeFileSync(stickerFile(number), buf)
  
              const meta = loadMeta()
              meta[number] = {
                  mimetype: sm.mimetype || 'image/webp',
                  isAnimated: !!sm.isAnimated,
                  isLottie: !!sm.isLottie || sm.mimetype === 'application/was',
                  savedAt: Date.now()
              }
              saveMeta(meta)
  
              return m.reply(`Stiker disimpan. Paigham ko reply karein target lalu ketik ${p}${c} ke liye menempelkannya.`)
          }
  
          if (sub === 'del' || sub === 'hapus') {
              const meta = loadMeta()
              if (!meta[number]) return m.reply('Aap abhi nahi punya stiker tersimpan.')
              delete meta[number]
              saveMeta(meta)
              try { fs.unlinkSync(stickerFile(number)) } catch {}
              return m.reply('Stiker tersimpan delete kiya gaya.')
          }
  
          if (!m.quoted) return m.reply(buildUsage(m))
  
          const withQuote = args.some(a => ['--quote', '-q'].includes(String(a).toLowerCase()))
  
          const sticker = await resolveSticker(m, number, botConfig)
          if (!sticker) {
              return m.reply(
                  `Abhi nahi maujood hai stiker. Save karein dulu ke sath reply stiker + ${p}${c} set, ` +
                  `ya bhejein tasveer/video ke sath caption ${p}${c}.`
              )
          }
  
          const stickerMessage = await buildStickerMessage(sock, sticker)
  
          if (withQuote && m.quoted.message) {
              stickerMessage.contextInfo = {
                  stanzaId: m.quoted.id || m.quoted.key?.id,
                  participant: m.quoted.sender || m.quoted.key?.participant,
                  quotedMessage: m.quoted.message
              }
          }
  
          await sock.relayMessage(
              m.chat,
              {
                  messageContextInfo: {
                      messageAssociation: {
                          associationType: STICKER_ANNOTATION,
                          parentMessageKey: buildParentKey(m)
                      }
                  },
                  stickerMessage
              },
              {}
          )
      } catch (error) {
          if (error?.userMessage) return m.reply(error.userMessage)
          console.error('[stickerreply]', error)
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
