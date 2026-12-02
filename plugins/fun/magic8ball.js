// cr: Abdul MD
// fun/magic8ball — satu file: metadata + kode feature (gabungan se engine5/plugins/fun/magic8ball.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "magic8ball",
  "command": [
    "magic8ball"
  ],
  "category": "fun",
  "desc": "Feature magic8ball",
  "usage": ".magic8ball",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/magic8ball", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/magic8ball.js'
  const __hmExports = {};
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const ANSWERS = [
  	'Ya, pasti!', 'Tidak diragukan lagi.', 'Sepertinya begitu.',
  	'Tanya lagi nanti.', 'Lebih baik tidak kuberitahu sekarang.',
  	'Jangan terlalu berharap.', 'Sangat meragukan.', 'Tidak mungkin.', 'Bisa jadi.',
  	'Peluangnya 100%!'
  ];
  
  const handler = async (m, { sock, text, args }) => {
  	const q = (args.join(' ') || text || '').trim();
  
  	await sock.sendMessage(m.chat, { react: { text: '🎱', key: m.key } }).catch(() => null);
  
  	const caption = `🎱 *MAGIC 8-BALL* 🎱\n\n` +
  		(q ? `❓ *Sawal:* "${q}"\n\n` : '') +
  		`🔮 *Jawab:* *${pick(ANSWERS)}*\n\n` +
  		`© ${global.namaBot}`;
  
  	return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  };
  
  handler.help = ['magic8ball'];
  handler.tags = ['fun'];
  handler.command = ['magic8ball', '8ball'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
