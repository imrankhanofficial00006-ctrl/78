// cr: Abdul MD
// main/menu — satu file: metadata + kode feature (gabungan se engine5/plugins/main/menu.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "menu",
  "command": [
    "menu",
    "help"
  ],
  "category": "info",
  "desc": "Abdul MD ka khubsurat main menu kholein",
  "usage": ".menu [kategori|all]"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/menu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/menu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { fileURLToPath } = require("url");
  
  const handler = async (m, { sock, getMenuData, usedPrefix, isOwner, isPremium, text, botSet, getMenuConfig, isJadiBot, db, richMenu }) => {
  
  	// tampilan modern (bergaya referensi): `.menu` = banner + INFO BOT/Aap + tombol; `.menu list` = list Chunein Menu
  	{
  		const _t = (text || '').trim().toLowerCase()
  		if (_t === '' || _t === 'list') {
  			try {
  				const modern = require('../../lib/modernmenu.js')
  				const raw = getMenuData() || {}
  				const categories = {}
  				let totalCmds = 0
  				for (const [cat, cmds] of Object.entries(raw)) {
  					const n = (cmds || []).length
  					if (n) { categories[cat] = cmds; totalCmds += n }
  				}
  				if (_t === 'list') {
  					if (await modern.sendMenuList(sock, m, { categories, totalCmds })) return
  				} else {
  					const jam = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', hour12: false }), 10)
  					const greet = jam < 12 ? '🌅 Subah Bakhair' : jam < 17 ? '☀️ Din Bakhair' : jam < 20 ? '🌤️ Shaam Bakhair' : '🌙 Shab Bakhair'
  					const l = (isOwner || isPremium) ? null : db.getLimitInfo(m.sender)
  					const ok = await modern.sendMainMenu(sock, m, {
  						isOwner, isPremium, greet, totalCmds,
  						name: m.pushName || 'Dost',
  						limitText: l ? `${l.limit}/${l.max}` : 'unlimited',
  						botVersion: require('../../package.json').version
  					})
  					if (ok) return
  				}
  			} catch (err) {
  				console.log('[MENU] menu modern nakaam, istemal karein menu text:', err.message)
  			}
  		}
  	}
  	// mode rich (.uimode rich): kartu menu interaktif Abdul MD; mode text ya nakaam -> aage barhein ke menu text di bawah
  	if (typeof richMenu === 'function' && await richMenu((text || '').trim().toLowerCase())) return
  
  	const rawMenu = getMenuData()
  	const forceText = ['text', 'biasa'].includes((text || '').trim().toLowerCase()) // `.menu text` = menu text polos
	const sub = forceText ? '' : (text || '').trim().toLowerCase()
  
  	const menu = {}
  	for (const [cat, cmds] of Object.entries(rawMenu || {})) {
  		menu[cat] = (cmds || []).map(c => {
  			if (typeof c === 'string') return c
  			if (Array.isArray(c)) return c[0]
  			const cmd = c.cmd ?? c.command
  			if (Array.isArray(cmd)) return cmd[0]
  			if (typeof cmd === 'string') return cmd
  			return c
  		})
  	}
  
  	const status = isOwner ? 'owner' : isPremium ? 'premium' : 'free user'
  	const typeSub = `${font(`this is the result for the *menu ${sub}*`)}`
  	const prfx = botSet.multiprefix ? `[${botSet.prefix || '.'}]` : 'multi prefix'
  	const info = m.senderInfo
  	const myinfo = info?.username ? `@${info.username}` : info?.jid?.split('@')[0] || info?.lid?.split('@')[0] || m.sender.split('@')[0]
  	const limitInfo = (isOwner || isPremium) ? 'unlimited' : (() => { const l = db.getLimitInfo(m.sender); return `${l.limit}/${l.max}` })()
  	
  	const greeting = m.pushName || 'kak'
  	
  	const formatSection = (category, cmds) => {
  		if (!cmds?.length) return ''
  		const label = (c) => {
  			const rawCmd = c.cmd ?? (Array.isArray(c.command) ? c.command[0] : c.command) ?? c
  			const name = typeof rawCmd === 'string' ? rawCmd : (rawCmd?.cmd ?? '')
  			return `${usedPrefix}${name}`
  		}
  		const lines = cmds.map((c) => `▢ ${label(c)}`)
  		return `${font(`*⌯ menu ${category}*\n${lines.join('\n')}`)}`
  	}
  
  	const botInfo = `${font(`*⌯ bot info:*`)}
  - bot name : *${global.namaBot}*
  - creator : *${global.namaOwner}*
  - prefix : \`${prfx}\`
  - mode : *${botSet.public ? 'public' : 'self'}*
  - library : *${global.library}*
  - version : \`${global.versi}\`
  - runtime : *${global.rtBot}*
  - type : *${global.typeSc}*
  - database : *${global.data}*`
  
  	const userInfo = `${font(`*⌯ users info:*`)}
  - name : *${m.pushName}*
  - number/username : *${myinfo}*
  - status : *${status}*
  - limit : \`${limitInfo}\``
  
  	const CATEGORY_ALIAS = {
  		random: 'main',
  	}
  
  	const allFolders = Object.keys(menu).sort()
	const hm = require("../../lib/haimiyamenu.js")
	const totalCmd = Object.values(menu).reduce((n, c) => n + (c?.length || 0), 0)
	const head = hm.header({
		ucapan: hm.ucapan(), name: m.pushName || greeting, botname: global.botname || global.namaBot,
		versi: global.versi, mode: botSet.public ? 'Public' : 'Self', total: totalCmd,
		owner: global.namaOwner, status: isOwner ? 'Owner' : isPremium ? 'Premium' : 'User', limit: limitInfo
	})
	let teks = ''

	if (sub === 'all') {
		teks = head + '\n\n' + Object.entries(menu).map(([cat, cmds]) => hm.section(cat, cmds, usedPrefix)).filter(Boolean).join('\n\n')

	} else if (sub) {
		const folder = CATEGORY_ALIAS[sub] || sub
		teks = head + '\n\n'
		if (menu[folder]?.length) {
			teks += hm.section(folder, menu[folder], usedPrefix)
		} else if (folder in menu) {
			teks += `Abhi nahi maujood hai command di category *${folder}*`
		} else {
			teks += `*Category ${sub}* nahi mila.\n\n` + hm.categories(allFolders, usedPrefix)
		}

	} else {
		// menu bunyadi: header + list category supaya perintahnya kelihatan
		teks = head + '\n\n' + hm.categories(allFolders, usedPrefix) + '\n\n' + `Ketik *${usedPrefix}menu all* ke liye sab command, ya *${usedPrefix}menu <category>* ke liye satu category.`
	}

	if (sub) teks += '\n\n' + hm.footer()

	if (global.menuPromo) teks = `${String(teks).replace(/\s+$/, '')}\n\n${global.menuPromo}`
  
  	// Menu rich/modern ho chuka ditangani di atas (modernmenu / richMenu). Di sini cukup bhejein menu text.
  	// (Dulu lewat entry.build() se setmenu.js purana -> selalu error "entry.build is not a function".)
  	return sock.sendMessage(m.chat, { text: teks }, { quoted: m })
  }
  
  handler.command = ['menu']
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
