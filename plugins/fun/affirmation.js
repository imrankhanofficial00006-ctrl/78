// cr: Abdul MD
// fun/affirmation — satu file: metadata + kode feature (gabungan se engine5/plugins/fun/affirmation.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "affirmation",
  "command": [
    "affirmation",
    "afirmasi"
  ],
  "category": "fun",
  "desc": "Feature affirmation",
  "usage": ".affirmation",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/affirmation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/affirmation.js'
  const __hmExports = {};
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const AFFIRMATIONS = [
  	'Kamu jauh lebih kuat dan hebat dari yang kamu kira.',
  	'Setiap langkah kecil yang kamu ambil hari ini tetaplah sebuah kemajuan.',
  	'Kamu pantas mendapatkan hal-hal baik dan kebahagiaan hari ini.',
  	'Kesalahan hari ini adalah guru berharga untuk keberhasilanmu besok.',
  	'Percaya pada dirimu sendiri, kamu mampu melewati semua tantangan.'
  ];
  
  const handler = async (m, { sock, reply }) => {
  	await sock.sendMessage(m.chat, { react: { text: '🌻', key: m.key } });
  
  	const text = `🌻 *AFIRMASI Din Ye*\n\n` +
  		`"${pick(AFFIRMATIONS)}"\n\n` +
  		`© ${global.namaBot}`;
  
  	return reply ? reply(text) : m.reply(text);
  };
  
  handler.help = ['affirmation'];
  handler.tags = ['fun'];
  handler.command = ['affirmation', 'afirmasi'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
