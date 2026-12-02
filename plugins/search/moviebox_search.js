// cr: Abdul MD
// talash/moviebox_search — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "movieboxsearch"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature movieboxsearch",
  "usage": ".moviebox_search"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/movie/moviebox_search", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/moviebox_search.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text && command !== 'moviebox_search') return m.reply(`Format ghalat hai!\n\nMisaal: *${usedPrefix}${command} query*`)
      
      m.reply('Ho raha memproses... Meherbani kar ke intezar karein.')
      try {
          let [query, page, perPage, subjectType] = (text || '').split('|');
          let url = `${global.web}/api/movie/moviebox_search?apikey=${global.apikey?.vxapi}&query=${encodeURIComponent(query || '')}&page=${encodeURIComponent(page || '')}&perPage=${encodeURIComponent(perPage || '')}&subjectType=${encodeURIComponent(subjectType || '')}`
          
          let res = await fetch(url)
          let json = await res.json()
          
          if (json.status && json.result) {
              let resData = json.result;
              
              if (typeof resData === 'string' && (resData.startsWith('http'))) {
                  try {
                      await conn.sendFile(m.chat, resData, 'result', `*HAIMIYA - MOVIE*`, m)
                  } catch (e) {
                      m.reply(resData)
                  }
              } 
              
              else if (resData.url || resData.image || resData.video) {
                  let mediaUrl = resData.url || resData.image || resData.video;
                  try {
                      await conn.sendFile(m.chat, mediaUrl, 'result', `*HAIMIYA - MOVIE*`, m)
                  } catch (e) {
                      m.reply(mediaUrl)
                  }
              }
              
              else {
                  let txt = `*HAIMIYA - MOVIE*\n\n`;
                  for (let k in resData) {
                      if (typeof resData[k] !== 'object' && typeof resData[k] !== 'function') {
                          txt += `*${k}:* ${resData[k]}\n`;
                      }
                  }
                  m.reply(txt.toLowerCase())
              }
          } else {
              m.reply('Process karne mein nakami hui data. Check karein wapis parameter ya limit API.')
          }
      } catch (e) {
          m.reply('Koi error aa gaya hai par server.')
      }
  }
  handler.help = ['moviebox_search']
  handler.tags = ['movie']
  handler.command = /^movieboxsearch$/i
  
  
  handler.premium = true
  
  handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
