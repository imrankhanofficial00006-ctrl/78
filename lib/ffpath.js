// cr: Abdul MD
// lib/ffpath.js — pastikan `ffmpeg`/`ffprobe` selalu sakta hai dipanggil oleh Sab feature.
// Panel (Pterodactyl dll) biasanya nahi punya ffmpeg sistem; binary bawaan npm dimasukkan ke PATH.
'use strict'
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

function has(cmd) { try { return spawnSync(cmd, ['-version'], { stdio: 'ignore' }).status === 0 } catch { return false } }

function install() {
  if (has('ffmpeg')) return 'sistem'
  const cands = []
  try { cands.push(require('@ffmpeg-installer/ffmpeg').path) } catch {}
  try { cands.push(require('ffmpeg-static')) } catch {}
  for (const bin of cands) {
    if (!bin || !fs.existsSync(bin)) continue
    try { fs.chmodSync(bin, 0o755) } catch {}
    const dir = path.dirname(bin)
    // beberapa paket menamai binary nahi hai "ffmpeg": banayein link supaya `ffmpeg` terpanggil
    const want = path.join(dir, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')
    if (!fs.existsSync(want)) { try { fs.symlinkSync(bin, want) } catch { try { fs.copyFileSync(bin, want); fs.chmodSync(want, 0o755) } catch {} } }
    process.env.PATH = dir + path.delimiter + (process.env.PATH || '')
    if (has('ffmpeg')) return 'bawaan'
  }
  console.log('[FFMPEG] ffmpeg nahi mila. Feature audio/video/stiker animasi butuh ffmpeg: `apt install ffmpeg` ya `npm i @ffmpeg-installer/ffmpeg`.')
  return null
}
module.exports = { install, has }
