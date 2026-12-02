// cr: Abdul MD
// Pengganti paket fork "vx" / "Abdul MD" / "engine" / "@itsliaaa/baileys" (nahi maujood hai di npm).
// Sab fungsi jo istemal hota hai feature nateeja porting maujood hai di Baileys biasa. Agar @itsliaaa/baileys terpasang
// (opsional), fungsi ekstra miliknya (AIRich, Toolkit, dst.) ikut istemal hota hai sebagai cadangan.
'use strict'
const base = require('@whiskeysockets/baileys')
let fork = {}
try { fork = require('@itsliaaa/baileys') } catch {}
const out = { ...fork, ...base }
if (!out.default) out.default = base.default || base
module.exports = out
