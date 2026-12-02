// cr: Abdul MD
// Pemasangan plugin se WhatsApp (.addfitur). Kode diuji dulu di folder staging pehle sahi-sahi dipasang.
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const ROOT = path.join(__dirname, '..')
const PDIR = path.join(ROOT, 'plugins')
const STAGE = path.join(PDIR, '.stage') // sedalam plugins/<category>/ agar require('../../lib/..') tetap sahi
const BACKUP = path.join(ROOT, 'database', 'plugin-backup')
const MAX_BYTES = 200 * 1024
const PROTECTED = new Set(['addfitur', 'delfitur', 'getfitur', 'reloadfitur', 'menu', 'restart'])

let busy = false

const TEMPLATE = `module.exports = {
  name: 'contoh',
  command: ['contoh', 'cth'],
  category: 'tools',
  desc: 'Tafseel singkat feature',
  usage: '<teks>',
  // owner: true,   // sirf owner
  // group: true,   // sirf di group
  // admin: true,   // sirf admin group
  run: async ({ sock, msg, from, sender, args, text, prefix, reply }) => {
    if (!text) return reply(\`Contoh: \${prefix}contoh halo\`)
    await reply(\`Kamu menulis: \${text}\`)
  }
}`

const commandsOf = (p) => (Array.isArray(p.command) ? p.command : [p.command]).map((c) => String(c).toLowerCase())
const validName = (s) => /^[a-z0-9][a-z0-9_-]{0,38}$/i.test(s || '')
const categories = () => {
  const dirs = fs.existsSync(PDIR) ? fs.readdirSync(PDIR, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name) : []
  return [...new Set([...require('./categories').ORDER, ...dirs])].filter((c) => c !== 'system') // 'system' = hook baghair command, nahi hai category menu
}

// Buang pagar kode ``` jo sering ikut tertempel se chat
function cleanCode(raw) {
  let c = String(raw || '').replace(/\r\n/g, '\n').trim()
  const m = c.match(/^```[a-z]*\n([\s\S]*?)\n?```$/i)
  if (m) c = m[1]
  return c.replace(/^\u200b|\u200b$/g, '').trim() + '\n'
}

function diagnose(code) {
  if (/^\s*(import\s.+from\s|export\s+(default|const|function|async))/m.test(code)) {
    return 'Kode memakai import/export (ESM). Plugin zaroori hai CommonJS: istemal karein require(...) aur module.exports = { ... }.'
  }
  if (!/module\.exports|exports\./.test(code)) {
    return 'Ye skrip mandiri, nahi hai plugin. Bungkus mein module.exports = { name, command, category, desc, run }. Dekhein misaal: .addfitur template'
  }
  return null
}

function syntaxCheck(file) {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', timeout: 15000 })
  if (r.status === 0) return null
  const lines = String(r.stderr).split('\n').map((l) => l.trim()).filter(Boolean)
  const where = lines.find((l) => /:\d+$/.test(l)) || ''
  const msg = lines.find((l) => /Error/.test(l)) || lines[0] || 'error sintaks'
  return `${msg}${where ? ` (${path.basename(where).replace(/^[^:]*:/, 'baris ')})` : ''}`
}

// opts: { code, category?, name, force?, current: [plugin...], reload: () => nateeja }
function install({ code, category, name, force = false, current, reload }) {
  if (busy) return { error: 'Ho raha maujood hai proses pemasangan lain. Koshish karein thora dobara.' }
  if (!validName(name)) return { error: 'Naam file ghalat hai. Istemal karein huruf/number/_/- saja (maks 39 karakter).' }
  if (Buffer.byteLength(code) > MAX_BYTES) return { error: `Kode terlalu besar (maks ${MAX_BYTES / 1024} KB).` }
  const hint = diagnose(code)
  if (hint) return { error: hint }

  busy = true
  fs.mkdirSync(STAGE, { recursive: true })
  const staged = path.join(STAGE, `${Date.now()}-${name}.js`)
  let target
  try {
    fs.writeFileSync(staged, code)

    const syn = syntaxCheck(staged)
    if (syn) return { error: `Kesalahan sintaks: ${syn}` }

    // muat sekali ke liye memeriksa bentuknya
    let plugin
    try {
      delete require.cache[require.resolve(staged)]
      plugin = require(staged)
    } catch (e) {
      const mod = String(e.paigham).match(/Nahi kar sakte find module '([^'./][^']*)'/)
      return { error: mod ? `Modul "${mod[1]}" belum terpasang. Jalankan di server: npm install ${mod[1]}` : `Gagal memuat kode: ${String(e.message).slice(0, 160)}` }
    } finally {
      delete require.cache[staged]
    }
    if (!plugin || typeof plugin.run !== 'function' || !plugin.command) return { error: 'Format plugin ghalat: wajib maujood hai run (fungsi) aur command. Dekhein misaal: .addfitur template' }
    const cmds = commandsOf(plugin)

    const cat = category || (categories().includes(require('./categories').canon(plugin.category)) ? require('./categories').canon(plugin.category) : 'custom')
    if (!validName(cat)) return { error: 'Naam category/folder ghalat hai.' }
    target = path.join(PDIR, cat, `${name}.js`)
    if (!target.startsWith(PDIR + path.sep)) return { error: 'Lokasi nahi diizinkan.' }
    if (PROTECTED.has(name) || cmds.some((c) => PROTECTED.has(c))) return { error: 'Naam/command wo dilindungi aur nahi boleh ditimpa.' }

    // bentrok command ke sath plugin lain
    const clash = []
    for (const c of cmds) {
      const owner = current.find((p) => commandsOf(p).includes(c) && p.__file !== target)
      if (owner) clash.push(`.${c} (${path.relative(PDIR, owner.__file || '?')})`)
    }
    if (clash.length) return { error: `Perintah sudah dipakai plugin lain: ${clash.join(', ')}. Ganti command-nya.` }

    const existed = fs.existsSync(target)
    if (existed && !force) return { error: `Plugin ${cat}/${name}.js sudah ada. Tambahkan -f untuk menimpa (yang lama dicadangkan).` }
    let backup = null
    if (existed) {
      fs.mkdirSync(BACKUP, { recursive: true })
      backup = path.join(BACKUP, `${cat}-${name}-${Date.now()}.js`)
      fs.copyFileSync(target, backup)
    }

    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.renameSync(staged, target)
    let res
    try {
      res = reload() || { nakaam: [] }
    } catch (e) {
      // reload melempar error: kembalikan keadaan semula supaya nahi maujood hai plugin rusak tertinggal
      if (backup) fs.copyFileSync(backup, target)
      else fs.rmSync(target, { force: true })
      try { reload() } catch {}
      return { error: `Pemuatan ulang gagal (${String(e && e.message || e).slice(0, 160)}). Dikembalikan seperti semula.` }
    }
    const bad = (res.nakaam || []).find((f) => path.join(PDIR, f.file) === target)
    if (bad) {
      // nakaam baad dipasang: kembalikan keadaan semula
      if (backup) fs.copyFileSync(backup, target)
      else fs.rmSync(target, { force: true })
      reload()
      return { error: `Gagal dimuat setelah dipasang (${String(bad.error).slice(0, 120)}). Dikembalikan seperti semula.` }
    }
    return { ok: true, cat, name, cmds, overwritten: existed, backup: backup && path.basename(backup), plugin }
  } finally {
    fs.rmSync(staged, { force: true })
    busy = false
  }
}

function remove({ plugin, reload }) {
  const file = plugin.__file
  if (!file || !file.startsWith(PDIR + path.sep)) return { error: 'Lokasi plugin nahi dikenali.' }
  const base = path.basename(file, '.js')
  if (PROTECTED.has(base) || commandsOf(plugin).some((c) => PROTECTED.has(c))) return { error: 'Plugin inti dilindungi aur nahi boleh delete kiya gaya.' }
  fs.mkdirSync(BACKUP, { recursive: true })
  const backup = path.join(BACKUP, `${path.basename(path.dirname(file))}-${base}-${Date.now()}.js`)
  fs.copyFileSync(file, backup)
  fs.rmSync(file, { force: true })
  try {
    reload()
  } catch (e) {
    // file ho chuka dicadangkan & delete kiya gaya; laporkan saja, mat lempar error mentah
    return { ok: true, file: path.relative(PDIR, file), backup: path.basename(backup), warn: `reload gagal: ${String(e && e.message || e).slice(0, 160)}` }
  }
  return { ok: true, file: path.relative(PDIR, file), backup: path.basename(backup) }
}

module.exports = { install, remove, cleanCode, TEMPLATE, commandsOf, categories, validName, PDIR, BACKUP, PROTECTED }
