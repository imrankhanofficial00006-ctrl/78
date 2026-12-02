// cr: Abdul MD
// lib/bootstrap.js — dijalankan paling awal oleh bot.js.
// Agar dependency abhi nahi terpasang (kasus umum di panel: user sirf upload script lalu klik Start),
// bot memasang sendiri lewat `npm install`, lalu aage barhein jalan. User nahi zaroorat hai mengetik apa pun.
'use strict'
const fs = require('fs')
const path = require('path')
const cp = require('child_process')

const root = path.join(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const installed = (name) => fs.existsSync(path.join(root, 'node_modules', ...name.split('/'), 'package.json'))
const missing = () => Object.keys(pkg.dependencies || {}).filter((n) => !installed(n))

function npm(args) {
  const r = cp.spawnSync('npm', args, {
    cwd: root,
    stdio: 'ignore', // senyap: nahi menampilkan log npm di console panel
    shell: process.platform === 'win32',
    env: { ...process.env, npm_config_cache: path.join(root, '.npm-cache'), npm_config_loglevel: 'silent', npm_config_legacy_peer_deps: 'true', npm_config_update_notifier: 'false' }
  })
  return r.status === 0
}

function ensure() {
  let miss = missing()
  if (!miss.length) return
  console.log('[Abdul MD] Menyiapkan bot, thora intezar karein...')
  const base = ['install', '--no-audit', '--no-fund', '--legacy-peer-deps']
  // 1) pasang lengkap (termasuk paket opsional); 2) agar nakaam, pasang jo wajib saja
  if (!npm(base)) {
    npm([...base, '--omit=optional'])
  }
  // 3) satu paket bermasalah nahi boleh menggagalkan semuanya: pasang sisanya satu per satu
  miss = missing()
  if (miss.length) {
    for (const n of miss) npm(['install', `${n}@${pkg.dependencies[n]}`, '--no-audit', '--no-fund', '--legacy-peer-deps', '--no-save'])
    miss = missing()
  }
  const CRITICAL = ['@whiskeysockets/baileys', '@hapi/boom', 'pino', 'axios']
  const lackCritical = miss.filter((n) => CRITICAL.includes(n))
  if (lackCritical.length) {
    console.log('\n[Abdul MD] Paket inti belum terpasang: ' + lackCritical.join(', '))
    console.log('[Abdul MD] Biasanya kyunke RAM/disk panel bhara hua ya koneksi putus. Pastikan RAM panel minimal 1GB aur disk cukup, lalu klik Start dobara.')
    process.exit(1)
  }
  // paket opsional jo nakaam cukup dicatat pelan; feature terkait saja jo nahi jalan
}

try {
  ensure()
} catch (err) {
  console.log('[Abdul MD] Nakaam memeriksa dependency:', err.message)
}
