// cr: Abdul MD
// religi/islami — satu file: metadata + kode feature (gabungan se engine3/plugins/religi/islami.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "islami",
  "command": [
    "islami",
    "niatsholat",
    "niatshalat",
    "berdoa",
    "gislam"
  ],
  "category": "islam",
  "desc": "Kumpulan Feature Islami (Asmaul Husna, Niat Sholat, Surah, Doa, Artikel, Kata Mutiara)",
  "usage": ".islami <fitur>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/islami", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/islami.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'islami',
      alias: [
          'asmaulhusna', 'niatsholat', 'niatshalat', 'surah', 'doa', 'berdoa', 
          'gislam'
      ],
      category: 'religi',
      description: 'Kumpulan feature Islami (Asmaul Husna, Niat Sholat, Surah, Doa, Artikel, Kata Mutiara)',
      usage: '.islami <feature>',
      isGroup: false,
      isBotAdmin: false,
      isAdmin: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function fetchJson(url) {
      try {
          const response = await axios.get(url)
          return response.data
      } catch (e) {
          throw e
      }
  }
  
  async function handler(m, { sock }) {
      const command = m.command.toLowerCase()
      const text = m.text || ''
  
      try {
          switch (command) {
              case 'asmaulhusna': {
                  let jir = await fetchJson('https://islamic-api-zhirrr.vercel.app/api/asmaulhusna')
                  let ye = jir.data
  
                  let tks = '☪️ *ASMAUL HUSNA*\n\n' + ye.map((item) => {
                      return `Urutan: ${item.index}\nLatin: ${item.latin}\nArab: ${item.arabic}\nTerjemahan ID: ${item.translation_id}\nTerjemahan EN: ${item.translation_en}\n`
                  }).join('\n')
                  m.reply(tks)
              }
              break
  
              case 'niatsholat': 
              case 'niatshalat': {
                  let jir = await fetchJson('https://islamic-api-zhirrr.vercel.app/api/niatshalat')
                  let niatSholat = jir
  
                  if (!text) {
                      let daftarNiat = '📋 *DAFTAR NIAT SHOLAT*\n\n' + niatSholat.map((item) => `- ${item.name}`).join('\n')
                      daftarNiat += `\n\n📌 Ketik \`${m.prefix}niatsholat [naam sholat]\` ke liye melihat niat\nMisaal: \`${m.prefix}niatsholat subuh\``
                      m.reply(daftarNiat)
                  } else {
                      let hasil = niatSholat.find((item) => item.name.toLowerCase().includes(text.toLowerCase()))
  
                      if (hasil) {
                          let tks = `🕋 *${hasil.name.toUpperCase()}*\n\n` +
                              `📄 Arab: ${hasil.arabic}\n` +
                              `🔤 Latin: ${hasil.latin}\n` +
                              `🌍 Terjemahan: ${hasil.terjemahan}`
                          m.reply(tks)
                      } else {
                           m.reply('❌ Niat sholat jo aap talash karein nahi mila. Check karein dobara naam sholatnya!')
                      }
                  }
              }
              break
  
              case 'surah': {
                  if (!text) {
                      m.reply(`⚠️ Ketik number surahnya!\nMisaal: \`${m.prefix}surah 1\` banayein ambil ayat-ayat se Al-Fatihah`)
                      return
                  }
  
                  m.reply('🕕 Ho raha memuat surah...')
                  let response = await fetchJson(`https://api.siputzx.my.id/api/s/surah?no=${text}`)
                  let data = response.data
                  if (data && data.length > 0) {
                      let surahText = data.map((ayat, index) =>
                          `۝ Ayat ${ayat.no}:\n` +
                          `${ayat.arab}\n` +
                          `${ayat.latin}\n` +
                          `_${ayat.indo}_`
                      ).join('\n\n')
  
                      if (surahText.length > 60000) {
                           m.reply('❌ Surah terlalu panjang ke liye bheja gaya via text. Meherbani kar ke talash karein ayat spesifik ya surah jo zyada pendek.')
                      } else {
                          m.reply(surahText)
                      }
                  } else {
                      m.reply('❌ Gak ketemu, check karein dobara number surahnya!')
                  }
              }
              break
  
              case 'doa':
              case 'berdoa': {
                  let jir = await fetchJson('https://doa-doa-api-ahmadramadhan.fly.dev/api')
                  let daftarDoa = jir
  
                  if (!text) {
                      let listDoa = '🤲 *DAFTAR DOA*\n\n' + daftarDoa.map((item) => `- ${item.doa}`).join('\n')
                       listDoa += `\n\n📌 Ketik \`${m.prefix}doa [naam doa]\` ke liye melihat doa\nMisaal: \`${m.prefix}doa doa pehle tidur\``
                      m.reply(listDoa)
                  } else {
                      let hasil = daftarDoa.find((item) => item.doa.toLowerCase().includes(text.toLowerCase()))
  
                      if (hasil) {
                          let tks = `🤲 *${hasil.doa.toUpperCase()}*\n\n` +
                              `📄 Ayat: ${hasil.ayat}\n` +
                              `🔤 Latin: ${hasil.latin}\n` +
                              `🌍 Artinya: ${hasil.artinya}`
                          m.reply(tks)
                      } else {
                           m.reply('❌ Doa jo aap talash karein nahi mila. Check karein dobara naam doanya!')
                      }
                  }
              }
              break
  
              case 'gislam': {
                  if (!text) return m.reply(`❓ Chahte hain talash karein artikel tentang apa?\nMisaal: \`${m.prefix}gislam puasa\``)
                  
                  try {
                      const response = await fetchJson(`https://artikel-islam.netlify.app/.netlify/functions/api/ms?page=1&s=${text}`)
                      if (response.success) {
                          const articles = response.data.data
                          if (!articles || articles.length === 0) return m.reply('❌ Artikel nahi mila.')
  
                          let message = `📚 *Nateeja Talash: ${text.toUpperCase()}*\nTotal: ${articles.length}\n\n`
                          articles.forEach((article, index) => {
                              message += `${index + 1}. *${article.title}*\n🔗 ${article.url}\n\n`
                          })
                          return m.reply(message)
                      } else {
                          return m.reply('❌ Nakaam mengambil data artikel.')
                      }
                  } catch (error) {
                      return m.reply('❌ Koi error aa gaya hai waqt mengambil data.')
                  }
              }
              break
          }
      } catch (e) {
          console.error('Religi Plugin Error:', e)
          m.reply('❌ Koi error aa gaya hai par sistem.')
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
