// cr: Abdul MD
// =====================================================================
//  lib/uimode.js — pilihan TAMPILAN bot (tersimpan, sakta hai diganti lewat chat baghair restart)
//
//    rich : UI kartu RICH HTML asli (richResponseMessage) — menu interaktif & sab balasan jadi kartu HTML.
//           Tampil automatic (auto-render / auto-download, baghair tombol "Download karein"), Nahi hai tasveer.
//    text : balasan text biasa (menu & tombol memakai pengirim bawaan)
//
//  Nilai awal se settings.js (global.uiMode, bawaan 'rich'). Baad owner memakai `.uimode`,
//  pilihannya tersimpan di database/uimode.json aur jeet gaye atas settings.js.
// =====================================================================
'use strict'

const { createStore } = require('./store')

const store = createStore('uimode', { mode: '' })

const ALIAS = {
  text: 'text', biasa: 'text', asli: 'text', classic: 'text', lama: 'text', polos: 'text', haimiya: 'text',
  rich: 'rich', ui: 'rich', html: 'rich', baru: 'rich', kartu: 'rich', card: 'rich'
}
const normalize = (v) => ALIAS[String(v || '').trim().toLowerCase()] || ''

// urutan prioritas: pilihan lewat .uimode (database) -> settings.js -> 'rich'
const get = () => normalize(store.data.mode) || normalize(global.uiMode) || 'rich'
const isRich = () => get() === 'rich'
// Rich HTML ASLI istemal hota hai kapan pun mode = rich. Kartu Tasveer nahi istemal hota hai dobara.
// (global.richNative = false di settings.js sirf ke liye mematikan paksa rich HTML baghair mengubah mode.)
const isNative = () => isRich() && global.richNative !== false

function set(v) {
  const m = normalize(v)
  if (!m) return null
  store.data.mode = m
  store.flush()
  return m
}

module.exports = { get, set, isRich, isNative, normalize }
