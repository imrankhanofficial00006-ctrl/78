// cr: Abdul MD
// owner/setmenu — badlein tipe tampilan menu: text (balasan text biasa) ya rich (kartu RICH HTML).
// Note: dulu file ye berisi 2 implementasi "setmenu" numpuk jadi satu (versi purana 7-tipe UI
// jo ho chuka mati/nahi istemal hota hai, ditimpa oleh versi text/rich di bawah lewat lib/uimode.js).
// Versi purana ho chuka delete kiya gaya supaya nahi dobara tabrakan/membingungkan ke sath versi on ye.
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "setmenu",
  "command": [
    "setmenu"
  ],
  "category": "owner",
  "desc": "change karein tipe tampilan menu",
  "usage": ".setmenu 1-2",
  "owner": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/setmenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setmenu.js'
  const __hmExports = {};

  // sirf dua pilihan: text (menu text biasa) & rich (kartu rich). Disimpan lewat lib/uimode.js
  const MENU_TYPES = {
  	1: { key: 'text', label: 'Text', description: 'Menu text biasa' },
  	2: { key: 'rich', label: 'Rich', description: 'Kartu rich (banner + tombol)' }
  }
  const uimode = require('../../lib/uimode.js')

  const handler = async (m, { sock, text, usedPrefix, reply }) => {
  	const arg = (text || '').trim().toLowerCase()
  	const byName = Object.values(MENU_TYPES).find((v) => v.key === arg)
  	const choice = byName || MENU_TYPES[arg]

  	if (!arg) {
  		const current = uimode.get()
  		const list = Object.entries(MENU_TYPES).map(([num, v]) => ` ${num}. *${v.label}* — ${v.description}`).join('\n')
  		return reply(`*Set tipe menu*\nMenu waqt ye: *${current === 'rich' ? 'Rich' : 'Text'}*\n\n*Pilihan:*\n${list}\n\nPakai: *${usedPrefix}setmenu 1* (text) ya *${usedPrefix}setmenu 2* (rich)`)
  	}

  	if (!choice) return reply(`Pilihan ghalat hai. Ketik *${usedPrefix}setmenu* ke liye dekhein pilihan (text / rich).`)

  	uimode.set(choice.key)
  	return reply(`✅ Tipe menu tabdeel kiya gaya ke *${choice.label}*.\nKetik *${usedPrefix}menu* ke liye mencoba.`)
  }

  handler.command = ['setmenu']
  handler.owner = true

  const __hmDefault = handler
  Object.defineProperty(__hmExports, "MENU_TYPES", { enumerable: true, get: () => MENU_TYPES });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
