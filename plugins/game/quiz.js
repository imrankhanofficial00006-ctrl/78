// cr: Abdul MD
// Game tebak-tebakan ala Abdul MD: jawab ke sath mengetik jawabannya langsung (baghair prefix)
const kit = require("../../lib/kit.js")
const sharp = require('sharp')
const Q = require("../../lib/adapter/quiz.js")
const { panel } = require("../../lib/uitext.js")
const { rp } = require("../../lib/gamesession.js")

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const head = (title, body, g) => panel(title, [{ head: '❓ *SOAL*', lines: [body] }, { head: '⏱️ *INFO*', lines: [`Waqt : ${(g.ttl || 60000) / 1000} detik`, `Hadiah : ${rp(g.prize)}`, `Jawab ke sath mengetik jawabannya • .hint ke liye madad • .nyerah menyerah`] }])
const busy = (c) => { if (Q.games.has(c.from)) throw bad(`Abhi bhi maujood hai game berjalan: *${Q.games.get(c.from).title}*. Jawab ya ketik ${c.prefix}nyerah.`) }
const hintOf = (s) => String(s).replace(/[A-Za-z0-9]/g, (ch, i) => (i % 3 === 0 ? ch : '_'))

// game text sederhana
const text = (title, data, mapFn, prize = 3000) => async (c) => {
  busy(c)
  const r = mapFn(Q.pick(Q.load(data)))
  const g = { title, answers: Array.isArray(r.a) ? r.a : [r.a], display: r.show || (Array.isArray(r.a) ? r.a[0] : r.a), prize, question: r.q, kind: 'text' }
  await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { text: head(title.toUpperCase(), r.q, g) }, { quoted: c.msg }))
  return null
}
const image = (title, data, mapFn, prize = 4000) => async (c) => {
  busy(c)
  const r = mapFn(Q.pick(Q.load(data)))
  const g = { title, answers: [r.a], display: r.a, prize, question: r.q }
  await Q.start(c.sock, c.from, c.msg, g, async () => {
    const caption = head(title.toUpperCase(), r.q, g)
    try { await c.sock.sendMessage(c.from, { image: { url: r.img }, caption }, { quoted: c.msg }) } catch { await c.sock.sendMessage(c.from, { text: caption + '\n_(gambar gagal dimuat)_' }, { quoted: c.msg }) }
  })
  return null
}
const COLORS = [['merah', '#e53935'], ['biru', '#1e88e5'], ['hijau', '#43a047'], ['kuning', '#fdd835'], ['oranye', '#fb8c00'], ['ungu', '#8e24aa'], ['pink', '#ec407a'], ['coklat', '#6d4c41'], ['abu-abu', '#9e9e9e'], ['hitam', '#212121'], ['putih', '#fafafa'], ['tosca', '#00acc1'], ['emas', '#d4af37'], ['biru muda', '#81d4fa'], ['hijau muda', '#aed581'], ['merah muda', '#f8bbd0']]

const specs = {
  tebakgambar: { desc: 'Tebak tasveer rebus/teka-teki visual', run: image('Tebak Gambar', 'tebakgambar', (j) => ({ img: j.img, a: j.jawaban, q: j.deskripsi || 'Tebak maksud gambar ini!' }), 5000) },
  tebakbenda: { desc: 'Tebak benda se teka-teki', run: text('Tebak Benda', 'tebakbenda', (j) => ({ q: j.question, a: j.answer, show: j.answer[0] })) },
  tebakbuah: { desc: 'Tebak naam buah se petunjuk', run: text('Tebak Buah', 'tebakbuah', (j) => ({ q: j.soal, a: j.jawaban })) },
  tebaklirik: { desc: 'Lengkapi lirik gana jo rumpang', run: text('Tebak Lirik', 'tebaklirik', (j) => ({ q: j.soal, a: j.jawaban }), 4000) },
  susunkata: { desc: 'Susun huruf acak jadi kata jo sahi', run: text('Susun Kata', 'susunkata', (j) => ({ q: `${j.soal}\nTipe: ${j.tipe}`, a: j.jawaban })) },
  siapakahaku: { desc: 'Tebak "siapakah aku?" dari ciri-ciri', run: text('Siapakah Aku', 'siapakahaku', (j) => ({ q: j.soal, a: j.jawaban })) },
  tebakanml: { desc: 'Tebak-tebakan lucu seputar Mobile Legends', run: text('Tebakan ML', 'tebakanml', (j) => ({ q: j.soal, a: j.jawaban }), 3500) },
  tebakkimia: { desc: 'Tebak lambang unsur kimia se namanya', run: text('Tebak Kimia', 'tebakkimia', (j) => ({ q: `Apa lambang unsur kimia se *${j.unsur}*?`, a: j.lambang }), 3000) },
  tebakgame: { desc: 'Tebak naam game se gambarnya', run: image('Tebak Game', 'tebakgame', (j) => ({ img: j.img, a: j.jawaban, q: 'Game apakah ini?' })) },
  tebaklogo: { desc: 'Tebak merek se logonya', run: image('Tebak Logo', 'tebaklogo', (j) => ({ img: j.img, a: j.jawaban, q: j.deskripsi || 'Logo apakah ini?' })) },
  tebaklagu: { desc: 'Tebak unwan gana se potongan audionya', run: async (c) => {
    busy(c); const j = Q.pick(Q.load('tebaklagu'))
    const g = { title: 'Tebak Gana', answers: [j.judul], display: `${j.judul} — ${j.artis}`, prize: 5000, ttl: 90000, question: 'Dengarkan potongan lagu' }
    await Q.start(c.sock, c.from, c.msg, g, async () => {
      await c.sock.sendMessage(c.from, { text: head('TEBAK LAGU', `Artis: *${j.artis}*\nTebak unwan lagunya se audio neeche diye gaye!`, g) }, { quoted: c.msg })
      try { await c.sock.sendMessage(c.from, { audio: { url: j.lagu }, mimetype: 'audio/mpeg', ptt: false }, { quoted: c.msg }) } catch { await c.sock.sendMessage(c.from, { text: '⚠️ Audio nakaam dimuat.' }) }
    }); return null
  } },
  tebakwarna: { desc: 'Tebak naam warna se kotak warna', run: async (c) => {
    busy(c); const [name, hex] = Q.pick(COLORS)
    const img = await sharp({ create: { width: 640, height: 360, channels: 3, background: hex } }).png().toBuffer()
    const g = { title: 'Tebak Warna', answers: [name], display: name, prize: 2500, question: 'Warna apakah ini?' }
    await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { image: img, caption: head('TEBAK WARNA', 'Warna apakah ini? (Bahasa Indonesia)', g) }, { quoted: c.msg })); return null
  } },
  family100: { desc: 'Family 100: tebak sab jawab survei (satu per satu)', run: async (c) => {
    busy(c); const j = Q.pick(Q.load('family100'))
    const g = { title: 'Family 100', question: j.soal, answers: j.jawaban, display: j.jawaban.join(', '), prize: 10000, ttl: 180000, family: { all: j.jawaban, found: new Set() } }
    await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { text: head('FAMILY 100', `${j.soal}\n\nAda *${j.jawaban.length}* jawab. Tebak satu per satu!`, g) }, { quoted: c.msg })); return null
  } },
  nyerah: { desc: 'Menyerah se game tebak-tebakan jo ho raha berjalan', run: async (c) => {
    const g = Q.stop(c.from); if (!g) throw bad('Tidak ada game yang sedang berjalan.')
    return `🏳️ Aap menyerah!\n\n🎮 ${g.title}\n✅ Jawab: *${g.display}*`
  } },
  hint: { desc: 'Petunjuk ke liye game tebak-tebakan jo ho raha berjalan', run: async (c) => {
    const g = Q.games.get(c.from); if (!g) throw bad('Tidak ada game yang sedang berjalan.')
    if (g.family) { const left = g.family.all.filter((_, i) => !g.family.found.has(i)); return `💡 Abhi bhi ${left.length} jawab. Ghalat satunya diawali *${left[0][0].toUpperCase()}* (${left[0].length} huruf).` }
    return `💡 Petunjuk: ${hintOf(g.display)}`
  } }
}
module.exports = kit.multi({ name: 'haimiya-quiz', category: 'game', emoji: '🧠', desc: 'Tebak tasveer/lirik/gana/logo/warna, susun kata, Family 100, dll', specs, alias: { skip: 'nyerah', surrender: 'nyerah' } })
