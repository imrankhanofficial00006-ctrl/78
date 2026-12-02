// cr: Abdul MD
// tools/deploy — satu file: metadata + kode feature (gabungan se engine3/plugins/tools/deploy.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "deploy",
  "command": [
    "deploy",
    "vercel"
  ],
  "category": "tools",
  "desc": "Deploy HTML ya file ZIP ke Vercel",
  "usage": ".deploy <namawebsite>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/deploy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/deploy.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const AdmZip = __hmDef(require("adm-zip"));
  
  const pluginConfig = {
      name: 'deploy',
      alias: ['vercel'],
      category: 'owner',
      description: 'Deploy HTML ya file ZIP ke Vercel',
      usage: '.deploy <namawebsite>',
      example: '.deploy mysite',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const name = m.args[0]
  
      if (!name || !m.quoted) {
          return m.reply(
              `ℹ️ *Maloomat PENGGUNAAN*\n\n` +
              `Feature ye istemal hota hai ke liye melakukan *deploy* (hosting) kode HTML ya file proyek lengkap (ZIP) secara langsung ke Vercel.\n\n` +
              `*CONTOH PENGGUNAAN:*\n` +
              `• Reply text/kode HTML ke sath command: \`${m.prefix}deploy namasitus\`\n` +
              `• Reply file \`.html\` ya \`.zip\` ke sath command: \`${m.prefix}deploy namasitus\``
          )
      }
  
      const token = config.vercel?.token
      if (!token) {
          return m.reply(`❌ *TOKEN Abhi nahi DIATUR*\n\nToken Vercel abhi nahi dikonfigurasi di settings sistem. Meherbani kar ke atur \`config.vercel.token\` terlebih dahulu.`)
      }
  
      m.react('🕕')
  
      let filesPayload = []
      let isZip = false
  
      try {
          if (m.quoted.mimetype === 'application/zip' || (m.quoted.filename && m.quoted.filename.endsWith('.zip'))) {
              isZip = true
              const buffer = await m.quoted.download()
              const zip = new AdmZip(buffer)
              const zipEntries = zip.getEntries()
  
              for (const entry of zipEntries) {
                  if (entry.isDirectory) continue
                  if (entry.entryName.includes('__MACOSX')) continue
  
                  filesPayload.push({
                      file: entry.entryName,
                      data: entry.getData().toString('base64'),
                      encoding: 'base64'
                  })
              }
  
              if (filesPayload.length === 0) {
                  m.react('❌')
                  return m.reply(`❌ *FILE ZIP Khali*\n\nFile ZIP jo Aap upload karein nahi berisi file apapun. Pastikan file ZIP tersebut berisi proyek HTML/Web statis.`)
              }
          } else if (
              m.quoted.mimetype === 'text/html' ||
              (m.quoted.filename && (m.quoted.filename.endsWith('.html') || m.quoted.filename.endsWith('.htm')))
          ) {
              const buffer = await m.quoted.download()
              filesPayload.push({
                  file: 'index.html',
                  data: buffer.toString('utf-8')
              })
          } else if (m.quoted.text || m.quoted.body) {
              let htmlContent = m.quoted.text || m.quoted.body
              if (!/<html|<!doctype html|<head|<body/i.test(htmlContent)) {
                  htmlContent = `<!DOCTYPE html>\n<html lang="id">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>${name}</title>\n</head>\n<body>\n${htmlContent}\n</body>\n</html>`
              }
  
              filesPayload.push({
                  file: 'index.html',
                  data: htmlContent
              })
          } else {
              m.react('❌')
              return m.reply(
                  `❌ *FORMAT Nahi DIDUKUNG*\n\n` +
                  `Sistem sirf mendukung deploy se format neeche diye gaye:\n` +
                  `• Text kode HTML\n` +
                  `• Dokumen \`.html\`\n` +
                  `• Dokumen arsip \`.zip\``
              )
          }
  
          const payload = {
              name,
              project: name,
              target: 'production',
              files: filesPayload,
              projectSettings: {
                  framework: null
              }
          }
  
          await axios.post(
              'https://api.vercel.com/v13/deployments',
              payload,
              {
                  headers: {
                      Authorization: `Bearer ${token}`,
                      'Content-Type': 'application/json'
                  },
                  timeout: 60000
              }
          )
  
          let domain = `${name}.vercel.app`
  
          try {
              const domainsRes = await axios.get(
                  `https://api.vercel.com/v9/projects/${name}/domains`,
                  {
                      headers: {
                          Authorization: `Bearer ${token}`
                      },
                      timeout: 30000
                  }
              )
  
              const domains = domainsRes.data.domains || []
  
              domain =
                  domains.find(d => !d.name.endsWith('.vercel.app'))?.name ||
                  domains.find(d => d.name.endsWith('.vercel.app'))?.name ||
                  domain
          } catch {
              // fallback ke default domain agar nakaam mengambil data domain
          }
  
          m.react('✅')
  
          await m.reply(
              `✅ *DEPLOY Kamyab*\n\n` +
              `Proyek Aap telah kamyab diunggah ke Vercel aur waqt ye ho raha mein proses penyebaran (building). Aap sakta hai segera mengaksesnya melalui link neeche diye gaye.\n\n` +
              `*RINCIAN DEPLOY:*\n` +
              `• Naam Proyek: *${name}*\n` +
              `• Tipe Proyek: *${isZip ? 'ZIP Archive (Banyak File)' : 'Static HTML (File Tunggal)'}*\n` +
              `• Link: https://${domain}`
          )
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('❌')
  
          const err =
              error.response?.data?.error?.message ||
              error.response?.data?.message ||
              error.message
  
          m.reply(`❌ *DEPLOY Nakaam*\n\nKoi error aa gaya hai waqt mencoba mengunggah proyek ke Vercel.\n\n*Penyebab Error:*\n> ${err}`)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
