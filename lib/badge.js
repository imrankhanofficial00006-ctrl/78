// cr: Abdul MD
// lib/badge.js — settings Badge Realtime (stiker badge bheja gaya sebagai reaction ke tiap paigham dakhil hon)
// Data: on hai, list [{ b64, isAnimated, n }], count (jumlah bawaan ke liye stiker jo abhi nahi punya jumlah sendiri)
// Nahi maujood hai limit jumlah stiker maupun jumlah bhejein; tiap stiker punya jumlah sendiri (n).
'use strict'
const st = require('./jstore').open('badge', { enabled: false, list: [], count: 1, buffer: '', isAnimated: false, updatedAt: 0 })

// migrasi data purana (satu stiker di `buffer`)
if (!Array.isArray(st.data.list)) st.data.list = []
if (st.data.buffer && !st.data.list.length) st.data.list.push({ b64: st.data.buffer, isAnimated: !!st.data.isAnimated })
if (!st.data.count || st.data.count < 1) st.data.count = 1

// jumlah efektif sebuah stiker: miliknya sendiri, ya bawaan global
st.countOf = (item) => {
  const n = Math.floor(Number(item && item.n))
  return n >= 1 ? n : Math.max(1, Math.floor(Number(st.data.count)) || 1)
}
st.total = () => st.data.list.reduce((a, it) => a + st.countOf(it), 0)

// number positif bulat baghair limit atas (null agar ghalat hai)
st.parseN = (raw) => {
  const s = String(raw ?? '').trim()
  if (!/^\d+$/.test(s)) return null
  const n = parseInt(s, 10)
  return n >= 1 && Number.isSafeInteger(n) ? n : null
}
module.exports = st
