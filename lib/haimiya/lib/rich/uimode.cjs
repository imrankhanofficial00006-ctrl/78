// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// =====================================================================
//  lib/uimode.js — pilihan TAMPILAN bot (tersimpan, sakta hai diganti lewat chat baghair restart)
//
//    text : balasan text biasa (menu & tombol memakai pengirim bot)
//    rich : UI kartu HTML (menu interaktif, sab balasan jadi kartu + tombol Salin)
//
//  Nilai awal se settings.js (global.uiMode). Baad owner memakai `.uimode`, pilihannya tersimpan
//  di database/uimode.json aur jeet gaye atas settings.js.
// =====================================================================

'use strict'

const { createStore } = require('./store.cjs')

const store = createStore('uimode', { mode: '' })

const ALIAS = {
  text: 'text', biasa: 'text', asli: 'text', classic: 'text', lama: 'text', polos: 'text', zerotwo: 'text',
  rich: 'rich', ui: 'rich', html: 'rich', baru: 'rich', kartu: 'rich', card: 'rich'
}
const normalize = (v) => ALIAS[String(v || '').trim().toLowerCase()] || ''

const get = () => normalize(store.data.mode) || normalize(global.uiMode) || 'rich'
const isRich = () => get() === 'rich'

function set(v) {
  const m = normalize(v)
  if (!m) return null
  store.data.mode = m
  store.flush()
  return m
}

module.exports = { get, set, isRich, normalize }
