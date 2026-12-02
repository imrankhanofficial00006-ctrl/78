// cr: Abdul MD
// main/guide — satu file: metadata + kode feature (gabungan se engine5/plugins/main/guide.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "guide",
  "command": [
    "tutorial",
    "guide",
    "panduan"
  ],
  "category": "info",
  "desc": "Tutorial penggunaan bot",
  "usage": ".guide"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/guide", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/guide.js'
  const __hmExports = {};
  const handler = async (m, { sock, reply, prefix, usedPrefix, command }) => {
  	await sock.sendMessage(m.chat, { react: { text: '⏱', key: m.key } }).catch(() => null);
  
  	const p = prefix || usedPrefix || '.';
  	const botName = global.namaBot;
  	const ownerName = global.namaOwner;
  	const userName = m.pushName || 'User';
  
  	const ruless = `📚 *TUTORIAL PENGGUNAAN BOT*
  
  1. *Penggunaan Prefix:*
  Sab command diawali ke sath tanda titik (*.*) ya prefix jo berlaku.
  _Misaal:_ \`${p}menu all\`
  
  2. *Feature Talash (Talash):*
  Istemal karein kata key baad command.
  _Misaal:_ \`${p}play unwan gana\` ya \`${p}lyric query\`
  
  3. *Feature Pengunduh (Downloader):*
  Sertakan link/URL media jo valid baad command.
  _Misaal:_ \`${p}pindl https://pin.it/xxxxxx\`
  
  4. *Feature Konversi Media (Convert/Maker):*
  Bhejein ya reply karein media (foto, audio, video) lalu ketik perintahnya.
  _Misaal:_ Photo ko reply karein lalu ketik \`${p}sticker\` ya reply karein VN ketik \`${p}tomp3\`
  
  5. *Madad & Donasi:*
  Ketik \`${p}owner\` ke liye menghubungi pengembang ya \`${p}sc\` ke liye maloomat source code.
  
  _Note: Agar mengalami kendala/error, hubungi owner bot._`;
  
  	const sections = [
  		{
  			title: "NAVIGASI Bunyadi",
  			highlight_label: "Pilihan",
  			rows: [
  				{ 
  					header: "📜 List MENU", 
  					title: `Dikhayein dashboard feature ${botName}`, 
  					description: ``, 
  					id: `${p}menu` 
  				},
  				{ 
  					header: "👑 Owner BOT", 
  					title: `Hubungi developer ${ownerName}`, 
  					description: ``, 
  					id: `${p}owner` 
  				}
  			]
  		}
  	];
  
  	const imageUrl = "https://raw.githubusercontent.com/sahrilcode/cdn3/main/uploads/fde534-1791630398577.jpg";
  
  	await sock.sendButtons(m.chat, {
  		image: { url: imageUrl },
  		text: ruless,
  		footer: `© ${botName}`,
  		messageParams: {
  			limited_time_offer: {
  				text: "Panduan User: " + userName,
  				url: global.wagc,
  				copy_code: "Haimiya-Tutorial",
  				expiration_time: Date.now() * 99999
  			},
  			bottom_sheet: {
  				in_thread_buttons_limit: 1,
  				list_title: "Tutorial",
  				button_title: "Pilih Aksi"
  			}
  		},
  		buttons: [
  			{
  				title: 'Navigasi Tez',
  				sections: sections,
  				icon: 'NONE'
  			},
  			{
  				displayText: 'Group Bot',
  				url: global.wagc
  			}
  		]
  	}, { quoted: m });
  
  	await sock.sendMessage(m.chat, { react: { text: '🕊️', key: m.key } }).catch(() => null);
  };
  
  handler.help = ['tutorial', 'guide', 'panduan'];
  handler.tags = ['main'];
  handler.command = ['tutorial', 'guide', 'panduan'];
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
