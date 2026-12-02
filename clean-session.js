// cr: Abdul MD
// Bersihkan sesi enkripsi jo rusak (penyebab "Bad MAC") Baghair logout. creds.json tetap aman.
// Istemal karein waqt bot MATI:  node clean-session.js
const fs = require('fs')
const path = require('path')
const config = require('./config')
const { alive } = require('./lib/singleton')

const dir = path.join(__dirname, config.sessionDir)
const lock = path.join(dir, '.bot.pid')

try {
  const pid = Number(fs.readFileSync(lock, 'utf8'))
  if (pid && alive(pid)) {
    console.log(`Bot abhi bhi berjalan (PID ${pid}). Hentikan dulu (Ctrl+C / pm2 stop), naya jalankan skrip ye.`)
    process.exit(1)
  }
} catch {}

if (!fs.existsSync(dir)) {
  console.log('Folder session nahi mila.')
  process.exit(0)
}
const remove = fs.readdirSync(dir).filter((f) => /^(session-|sender-key-|sender-key-memory-).*\.json$/.test(f))
for (const f of remove) fs.rmSync(path.join(dir, f), { force: true })
console.log(`Khatam: ${remove.length} file sesi delete kiya gaya. creds.json aur key lain tetap utuh.`)
console.log('Jalankan bot dobara. Sesi banaya gaya ulang automatic waqt maujood hai paigham dakhil hon (beberapa paigham pertama sakta hai tertunda).')
