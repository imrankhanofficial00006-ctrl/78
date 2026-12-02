// cr: Abdul MD
/**
‎✧ Name    : albumCache
‎✧ Category: lib
‎✧ Deskripsi: Cache in-memory buat ngelacak album (multi-foto/video) WhatsApp.
‎✧          Dipisah dari img2sp.js supaya bisa dipake plugin manapun (crm,
‎✧          relaymsg, img2sp, dst) tanpa harus saling require satu sama lain.
**/

const { proto } = require("../../../baileys-compat.js") // sesuaikan agar naam package proto fork aap beda

const ALBUM_ASSOCIATION_TYPE = 1
const ALBUM_CACHE_TTL_MS = 15 * 60 * 1000 // 15 minute
const ALBUM_CACHE_MAX_PER_CHAT = 200

// PENTING: istemal karein global, Nahi hai const module-scope biasa. Har hot-reload
// (.ganticode) bikin instance module Naya ke sath closure naya — agar Map ye
// sirf module-scope const, plugin jo require() sekali pas boot aur gak pernah
// di-reload (misal handler.js) bakal terus nunjuk ke Map versi Purana, sementara
// plugin jo abis di-reload nunjuk ke Map versi Naya jo khali. Data jo
// ditulis ghalat satu gak akan pernah kebaca jo lain. Istemal karein global supaya
// sab instance module (purana maupun naya, se file manapun) selalu baca/tulis
// Map jo sama persis.
if (!global.__albumMessageCache) global.__albumMessageCache = new Map()
const albumMessageCache = global.__albumMessageCache // chat -> Array<{ id, timestamp, normalized }>

function normalizeMessage(rmsg) {
    return proto.WebMessageInfo.toObject(
        proto.WebMessageInfo.fromObject(rmsg),
        {
            enums: Number,
            longs: Number,
            bytes: String,
            defaults: false,
        },
    )
}

function getSenderId(key) {
    if (!key) return null
    if (key.fromMe) return 'me'
    return key.participant || key.remoteJid || null
}

// Kholein bungkus associatedChildMessage (agar maujood hai) jadi bentuk paigham biasa,
// biar konsumen (img2sp, crm, dst) gak zaroorat hai tau soal struktur asosiasi album.
function unwrapAssociatedChild(msg) {
    const contextInfo = msg.message?.messageContextInfo
    const inner = msg.message?.associatedChildMessage?.message
    if (!inner) return msg

    return {
        ...msg,
        message: {
            ...inner,
            messageContextInfo: contextInfo,
        },
    }
}

function pruneAlbumCacheEntry(list) {
    const cutoff = Date.now() - ALBUM_CACHE_TTL_MS
    let start = 0
    while (start < list.length && list[start].timestamp < cutoff) start++
    if (start > 0) list.splice(0, start)
    if (list.length > ALBUM_CACHE_MAX_PER_CHAT) list.splice(0, list.length - ALBUM_CACHE_MAX_PER_CHAT)
}

// Dipanggil ke liye Har paigham dakhil hon (biasanya se messageHandler di handler.js,
// pehle ya sesudah serialize — bebas, asal raw msg ala Baileys). Nahi hai sirf
// pas command dipanggil, kyunke agar gitu, album jo direply pasti udah lewat
// duluan aur gak ketangkep. Konsekuensinya: talash album sirf nemu item jo
// diterima SELAGI bot dobara nyala (album jo dakhil hon pehle bot restart gak maujood hai).
function cacheAlbumCandidate(rawMsg) {
    if (!rawMsg) return

    const chat = rawMsg.key?.remoteJid
    if (!chat || !rawMsg.message) return

    let normalized
    try {
        normalized = normalizeMessage(rawMsg)
    } catch (e) {
        console.log('[albumCache] DEBUG cacheAlbumCandidate normalize nakaam:', e.message)
        return
    }

    const assoc = normalized?.message?.messageContextInfo?.messageAssociation
    const hasAssocChild = normalized?.message?.associatedChildMessage

    // Sirf zaroorat hai simpen paigham jo emang bagian se asosiasi album (hemat memori)
    if (!assoc?.parentMessageKey && !hasAssocChild) return

    if (!albumMessageCache.has(chat)) albumMessageCache.set(chat, [])
    const list = albumMessageCache.get(chat)

    list.push({
        id: normalized.key?.id,
        timestamp: Date.now(),
        normalized,
    })

    pruneAlbumCacheEntry(list)
}

function findAlbumChildren(chat, parentId, parentSender) {
    const list = albumMessageCache.get(chat)
    if (!list?.length) return []

    const children = []

    for (const entry of list) {
        if (entry.id === parentId) continue

        const normalized = entry.normalized
        const assoc = normalized?.message?.messageContextInfo?.messageAssociation
        if (!assoc?.parentMessageKey) continue
        if (assoc.parentMessageKey.id !== parentId) continue
        if (assoc.parentMessageKey.remoteJid && assoc.parentMessageKey.remoteJid !== chat) continue
        if (assoc.associationType !== ALBUM_ASSOCIATION_TYPE) continue

        if (getSenderId(normalized.key) !== parentSender) continue

        children.push(normalized)
    }

    return children
}

module.exports = {
    ALBUM_ASSOCIATION_TYPE,
    normalizeMessage,
    getSenderId,
    unwrapAssociatedChild,
    cacheAlbumCandidate,
    findAlbumChildren,
}