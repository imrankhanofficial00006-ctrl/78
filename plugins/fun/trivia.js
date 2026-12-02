// cr: Abdul MD
// fun/trivia — satu file: metadata + kode feature (gabungan se engine5/plugins/fun/trivia.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "trivia",
  "command": [
    "trivia",
    "jawabtrivia"
  ],
  "category": "fun",
  "desc": "Feature trivia",
  "usage": ".trivia",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/trivia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/trivia.js'
  const __hmExports = {};
  const SESSIONS = new Map();
  
  const TRIVIA = [
  	{ q: 'Apa ibu kota Jepang?', a: 'tokyo' },
  	{ q: 'Berapa jumlah benua di dunia?', a: '7' },
  	{ q: 'Planet apa yang dijuluki Planet Merah?', a: 'mars' },
  	{ q: 'Apa nama mata uang Jepang?', a: 'yen' },
  	{ q: 'Hewan apa yang dijuluki raja hutan?', a: 'singa' },
  	{ q: 'Berapa jumlah hari dalam tahun kabisat?', a: '366' },
  	{ q: 'Apa bahasa pemrograman yang dibuat oleh Brendan Eich?', a: 'javascript' },
  	{ q: 'Apa nama gas yang dihirup manusia untuk bernapas?', a: 'oksigen' },
  	{ q: 'Siapa presiden pertama Republik Indonesia?', a: 'soekarno' },
  	{ q: 'Apa mamalia terbesar di dunia?', a: 'paus biru' },
  	{ q: 'Unsur kimia dengan lambang Au adalah?', a: 'emas' },
  	{ q: 'Berapa jumlah warna pada pelangi?', a: '7' },
  	{ q: 'Gunung tertinggi di dunia adalah?', a: 'everest' },
  	{ q: 'Organ tubuh manusia yang berfungsi memompa darah adalah?', a: 'jantung' },
  	{ q: 'Apa ibu kota negara Australia?', a: 'canberra' },
  	{ q: 'Penemu lampu pijar adalah?', a: 'thomas alva edison' },
  	{ q: 'Apa nama candi Buddha terbesar di dunia yang ada di Indonesia?', a: 'borobudur' },
  	{ q: 'Pulau terbesar di Indonesia adalah pulau?', a: 'papua' },
  	{ q: 'Apa nama alat musik gesek berkulit kayu dengan 4 senar?', a: 'biola' },
  	{ q: 'Berapa sisi yang dimiliki bangun ruang kubus?', a: '6' },
  	{ q: 'Negara manakah yang terkenal dengan Menara Pisa?', a: 'italia' },
  	{ q: 'Siapakah penemu teori relativitas?', a: 'albert einstein' },
  	{ q: 'Burung yang tidak bisa terbang namun pandai berenang di kutub adalah?', a: 'penguin' },
  	{ q: 'Bumi berputar pada porosnya disebut?', a: 'rotasi' },
  	{ q: 'Apa mata uang negara Korea Selatan?', a: 'won' }
  ];
  
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const handler = async (m, { sock, text, args, usedPrefix, command }) => {
  	const cmd = command.toLowerCase();
  	const prefix = usedPrefix || '.';
  
  	if (cmd === 'trivia') {
  		const item = pick(TRIVIA);
  		SESSIONS.set(m.chat, item.a.toLowerCase());
  
  		await sock.sendMessage(m.chat, { react: { text: '🧠', key: m.key } }).catch(() => null);
  
  		const message = `🧠 *TRIVIA TIME!* 🧠\n\n` +
  			`${item.q}\n\n` +
  			`Jawab ke sath: *${prefix}jawabtrivia [jawab]*\n\n` +
  			`© ${global.namaBot}`;
  
  		return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  	}
  
  	if (cmd === 'jawabtrivia') {
  		const ans = (args.join(' ') || text || '').toLowerCase().trim();
  		const correct = SESSIONS.get(m.chat);
  
  		if (!correct) {
  			return sock.sendMessage(m.chat, {
  				text: `❌ Abhi nahi maujood hai trivia on di chat ye!\nKetik *${prefix}trivia* ke liye memulai sawal naya.\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (!ans) {
  			return sock.sendMessage(m.chat, {
  				text: `📌 *Format Ghalat!*\nKetik jawabanmu: *${prefix}jawabtrivia <jawab>*\n\nMisaal: *${prefix}jawabtrivia tokyo*\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (ans === correct) {
  			SESSIONS.delete(m.chat);
  			await sock.sendMessage(m.chat, { react: { text: '🎉', key: m.key } }).catch(() => null);
  
  			const message = `🎉 *Sahi SEKALI!* 🎉\n\n` +
  				`Jawab aap tepat: *${correct.toUpperCase()}*!\n` +
  				`Aap pintar banget, terus asah wawasanmu!\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		} else {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  
  			const message = `❌ *Jawab Ghalat!*\n\n` +
  				`Koshish karein tebak dobara ya ketik *${prefix}trivia* ke liye mengganti soal naya.\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		}
  	}
  };
  
  handler.help = ['trivia', 'jawabtrivia'];
  handler.tags = ['fun'];
  handler.command = ['trivia', 'jawabtrivia'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
