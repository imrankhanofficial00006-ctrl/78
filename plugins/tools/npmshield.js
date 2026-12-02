// cr: Abdul MD
// tools/npmshield — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/npmshield.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "npmshield",
  "command": [
    "npmshield"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/npmshield", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/npmshield.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  /**
   ╔══════════════════════
        ⧉  [npmshield] — [tools]
  ╚══════════════════════
  
    ✺ Type     : Plugin ESM
    ✺ Creator  : Abdul MD
    ✺ Note    : menyediakan quick info berbasis badge, bukan untuk analisis data mendalam atau perhitungan presisi, ditanya berguna engga nya juga kurang tau v:
  */
  
  const pluginConfig = {
    name: "npmshield",
    alias: [],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
      try {
          if (!text) {
              return m.reply(`*Misaal:* ${usedPrefix + command} /npm/dw/react`)
          }
  
          await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })
  
          let path = text.trim()
          if (!path.startsWith('/')) {
              return m.reply(`🍂 *Path ghalat hai.*\nGunakan:\n*/npm/dw/react*`)
          }
  
          const url = `https://img.shields.io${path}?format=json`
  
          const res = await fetch(url, {
              headers: {
                  "user-agent": "Mozilla/5.0",
                  "accept": "application/json,image/svg+xml"
              }
          })
  
          if (!res.ok) {
              return m.reply(`🍂 *Fetch nakaam.*\nStatus: *${res.status}*`)
          }
  
          const type = res.headers.get('content-type') || ''
  
          if (type.includes('application/json')) {
              const data = await res.json()
  
              let output = `📦 *Shields.io Badge Info*\n\n`
              output += `🏷️ *Label:* ${data.label || '-'}\n`
              output += `📊 *Value:* ${data.message || '-'}\n`
              output += `🎨 *Color:* ${data.color || '-'}\n`
  
              if (data.namedLogo) {
                  output += `🧩 *Logo:* ${data.namedLogo}\n`
              }
  
              return m.reply(output)
          }
  
          const svg = await res.text()
  
          const texts = [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)]
              .map(v => v[1].replace(/&[^;]+;/g, '').trim())
              .filter(Boolean)
  
          if (texts.length >= 2) {
              let output = `📦 *Shields.io Badge Info (SVG)*\n\n`
              output += `🏷️ *Label:* ${texts[0]}\n`
              output += `📊 *Value:* ${texts[texts.length - 1]}\n`
              output += `🖼️ *Source:* SVG fallback\n`
  
              return m.reply(output)
          }
  
          throw new Error('SVG parse nakaam')
      } catch (e) {
          await m.reply(`🍂 *Process karne mein nakami hui badge.*\nEndpoint nahi sakta hai dibaca.`)
      } finally {
          await conn.sendMessage(m.chat, { react: { text: '', key: m.key } })
      }
  }
  
  handler.register = false; // true kan agar maujood hai feature register ya list di bot mu.
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
