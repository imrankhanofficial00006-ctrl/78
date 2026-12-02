// cr: Abdul MD
// lib/engine/rank.js — menandai plugin nateeja adapter engine ke sath rank muat (number kecil = jeet gaye agar naam command bentrok).
// Plugin asli Abdul MD nahi punya penanda ye sehingga selalu dimuat zyada dulu aur nahi pernah tertimpa.
'use strict'
module.exports = (rank, fn) => (...args) => {
  const p = fn(...args)
  if (p && typeof p === 'object') Object.defineProperty(p, '__ported', { value: rank, enumerable: false, configurable: true, writable: true })
  return p
}
