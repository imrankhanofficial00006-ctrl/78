// cr: Abdul MD
// fun/mimpi — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/mimpi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mimpi",
  "command": [
    "mimpi",
    "dream",
    "dreamworld"
  ],
  "category": "fun",
  "desc": "Jelajahi dunia mimpimu berdasarkan Name",
  "usage": ".mimpi <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/mimpi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mimpi.js'
  const __hmExports = {};
  /**
   * Mimpi / Dream World - Fun dream interpretation generator
   * Ported by Abdul MD
   */
  
  const pluginConfig = {
      name: 'mimpi',
      alias: ['dream', 'dreamworld'],
      category: 'fun',
      description: 'Jelajahi dunia mimpimu berdasarkan naam',
      usage: '.mimpi <naam>',
      example: '.mimpi Haimiya',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }
  
  const DREAM_LEVELS = ['Lucid ✨', 'Mystic 🌟', 'Ethereal 💫', 'Divine 🌙', 'Legendary 🎇']
  const DREAM_QUALITIES = ['Peaceful 😌', 'Adventure 🚀', 'Mystical 🔮', 'Prophecy 📖', 'Epic 🗺️']
  
  const ELEMENTS = [
      '🌊 Lautan Kristal Bercahaya',
      '🌈 Pelangi Mengambang',
      '🌺 Taman Melayang',
      '⭐ Konstelasi Hidup',
      '🌙 Bulan Kembar',
      '🏰 Kastil Awan',
      '🌋 Gunung Prisma',
      '🎭 Theater Bayangan'
  ]
  
  const EVENTS = [
      '🦋 Kupu-kupu membawa pesan rahasia',
      '🎭 Topeng menari sendiri',
      '🌊 Hujan bintang jatuh ke laut',
      '🎪 Parade makhluk ajaib',
      '🌺 Bunga bernyanyi lagu kuno',
      '🎨 Lukisan menjadi hidup',
      '🎵 Musik terlihat sebagai warna',
      '⚡ Petir membentuk tangga ke langit'
  ]
  
  const ENCOUNTERS = [
      '🐉 Naga Pelangi Bijaksana',
      '🧙‍♂️ Penyihir Bintang',
      '🦊 Rubah Spirit Sembilan Ekor',
      '🧝‍♀️ Peri Pembawa Mimpi',
      '🦁 Singa Kristal',
      '🐋 Paus Terbang Mistis',
      '🦅 Burung Phoenix Waktu',
      '🐢 Kura-kura Pembawa Dunia',
      '🦄 Unicorn Dimensi'
  ]
  
  const POWERS = [
      '✨ Mengendalikan Waktu',
      '🌊 Berbicara dengan Elemen',
      '🎭 Shapeshifting',
      '🌈 Manipulasi Realitas',
      '👁️ Penglihatan Masa Depan',
      '🎪 Teleportasi Dimensi',
      '🌙 Penyembuhan Spiritual',
      '⚡ Energi Kosmik'
  ]
  
  const MESSAGES = [
      'Perjalananmu akan membawa perubahan besar',
      'Rahasia kuno akan terungkap dalam waktu dekat',
      'Kekuatan tersembunyi akan segera bangkit',
      'Takdir baru menanti di horizon',
      'Koneksi spiritual akan menguat',
      'Transformasi besar akan terjadi',
      'Pencerahan akan datang dari arah tak terduga',
      'Misi penting akan segera dimulai'
  ]
  
  function generateDream(seed) {
      const seedNum = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 0)
      
      const pick = (arr) => arr[seedNum % arr.length]
      const pickMulti = (arr, count) => {
          const shuffled = [...arr].sort(() => Math.random() - 0.5)
          return shuffled.slice(0, count)
      }
      
      return {
          level: pick(DREAM_LEVELS),
          quality: pick(DREAM_QUALITIES),
          elements: pickMulti(ELEMENTS, 3),
          events: pickMulti(EVENTS, 2),
          encounters: pickMulti(ENCOUNTERS, 2),
          powers: pickMulti(POWERS, 2),
          message: pick(MESSAGES)
      }
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      let name = args.join(' ') || m.pushName || m.sender.split('@')[0]
      
      await m.react('🌙')
      await m.reply('🌙 *Memasuki alam mimpi...*')
      await new Promise(r => setTimeout(r, 1500))
      
      const dream = generateDream(name)
      
      let txt = `╭═══❯ *🌙 DREAM WORLD* ❮═══\n`
      txt += `│ 👤 *Explorer:* ${name}\n`
      txt += `│ ⭐ *Level:* ${dream.level}\n`
      txt += `│ 💫 *Quality:* ${dream.quality}\n`
      txt += `│ 🌈 *Elements:*\n`
      for (const el of dream.elements) {
          txt += `│ ├ ${el}\n`
      }
      txt += `│ 🎪 *Events:*\n`
      for (const ev of dream.events) {
          txt += `│ ├ ${ev}\n`
      }
      txt += `│ 🌟 *Encounters:*\n`
      for (const enc of dream.encounters) {
          txt += `│ ├ ${enc}\n`
      }
      txt += `│ 💫 *Powers:*\n`
      for (const pow of dream.powers) {
          txt += `│ ├ ${pow}\n`
      }
      txt += `│ 🔮 *Paigham:*\n`
      txt += `│ ${dream.message}\n`
      txt += `╰════════════════════`
      
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
