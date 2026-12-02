// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (sebelumnya di lib/) ─────────
const libs = {
    "livenet": (module, exports, require) => {
// Penyalaan relay + tunnel milik feature pinlive (server relay lokal WebSocket + tunnel cloudflared),
// supaya kartu di mein chat sakta hai mengambil data lewat jaringan (sandbox kartu WA nahi boleh fetch biasa).
// start() aman dipanggil berkali-kali. Band karein ke sath LIVENET=off (environment variable).
const pin = require('livenet/pinlive-relay'), pinT = require('livenet/pinlive-tunnel')

let started = false
function start() {
  if (started) return
  started = true
  if (String(process.env.LIVENET || '').toLowerCase() === 'off') { console.log('[livenet] LIVENET=off — pinlive nahi dinyalakan'); return }
  setTimeout(() => { try { pin.nyalakan(); pinT.nyalakan() } catch (e) { console.log('[pinlive] nakaam nyala:', e.message) } }, 1000)
}
module.exports = { start, pin, pinT }
    },
    "livenet/pinlive-tunnel": (module, exports, require) => {
// ===========================================================================
// PINLIVE — tunnel
//
// Salinan pola se lib/catur-tunnel.js aur lib/musiklive-tunnel.js,
// disesuaikan banayein relay Pinlive (lib/pinlive-relay.js) jo jalan di port
// terpisah. Nahi banaya gaya satu tunnel gabungan ke sath jo lain kyunke satu
// proses `cloudflared tunnel --url` sirf sakta hai mengarah ke satu port tujuan —
// jadi tiap relay (catur, musik, pin) punya proses cloudflared aur berkas
// URL-nya masing-masing, tapi semuanya boleh menyala bersamaan baghair bentrok.
//
// Band karein penyalaan automatic lewat PINLIVE_TUNNEL=off.
//
// Istemal hota hai index.js:
//   const { bacaRelayPin } = require('./lib/pinlive-tunnel');
// ===========================================================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { pastikanCloudflared } = require('livenet/cloudflared');
const relay = require('livenet/pinlive-relay');


const URL_FILE = path.join(process.cwd(), 'database', 'runtime', 'livenet-pinlive-tunnel-url.txt');

let proses = null;
let sudahNyala = false;
let gagalBeruntun = 0;
const MAKS_GAGAL = 3;

function jadwalUlang() {
    if (gagalBeruntun >= MAKS_GAGAL) {
        console.log('⛔ [PINLIVE] tunnel nakaam ' + MAKS_GAGAL + ' kali beruntun — menyerah. ' +
            'Perbaiki cloudflared lalu restart bot.');
        return;
    }
    setTimeout(jalankanCloudflared, 5000);
}

async function cariCloudflared() {
    const kandidat = [
        process.env.CLOUDFLARED_BIN,
        path.join(os.homedir(), 'cloudflared'),
        path.join(os.homedir(), '.local', 'bin', 'cloudflared'),
        path.join(process.cwd(), 'cloudflared'),
        path.join(process.cwd(), 'bin', 'cloudflared'),
        '/usr/local/bin/cloudflared',
        '/usr/bin/cloudflared',
        '/usr/sbin/cloudflared',
        '/snap/bin/cloudflared',
        '/opt/cloudflared/cloudflared',
        '/opt/homebrew/bin/cloudflared'
    ].filter(Boolean);

    for (const j of kandidat) {
        try { if (fs.existsSync(j)) return j; } catch (e) { }
    }
    for (const dir of String(process.env.PATH || '').split(path.delimiter)) {
        if (!dir) continue;
        const j = path.join(dir, 'cloudflared');
        try { if (fs.existsSync(j)) return j; } catch (e) { }
    }
    // Auto-download agar nahi ketemu
    return await pastikanCloudflared();
}

/** Ditulis ke log waktu tidak ketemu, biar jelas di mana saja sudah dicari. */
function tempatDicari() {
    return [
        'CLOUDFLARED_BIN (env)',
        '~/cloudflared', '~/.local/bin/cloudflared',
        './cloudflared', './bin/cloudflared',
        '/usr/local/bin', '/usr/bin', '/usr/sbin', '/snap/bin', '/opt/cloudflared', '/opt/homebrew/bin',
        'semua folder di PATH'
    ].join(', ');
}

function pastikanBisaDieksekusi(bin) {
    try { fs.accessSync(bin, fs.constants.X_OK); return true; } catch (e) { }
    try {
        fs.chmodSync(bin, 0o755);
        fs.accessSync(bin, fs.constants.X_OK);
        console.log('🔧 [PINLIVE] izin eksekusi cloudflared diperbaiki (chmod +x)');
        return true;
    } catch (e) {
        console.log('⚠️ [PINLIVE] cloudflared maujood hai di ' + bin + ' tapi tidak bisa dieksekusi (' +
            (e && e.code || 'EACCES') + '). Jalankan: chmod +x ' + bin);
        return false;
    }
}

async function jalankanCloudflared() {
    if (proses) return;

    const bin = await cariCloudflared();
    if (!bin) {
        console.log('ℹ️ [PINLIVE] cloudflared nahi ketemu di mesin ye. Dicari di: ' + tempatDicari() + '.\n' +
            '   Pasang cloudflared di node ini, atau tunjuk lokasinya lewat CLOUDFLARED_BIN=/path/ke/cloudflared (environment variable).');
        return;
    }
    if (!pastikanBisaDieksekusi(bin)) return;

    let dapat = false, buf = '';
    const mulai = Date.now();
    try {
        proses = spawn(bin, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:' + relay.PORT]);
    } catch (e) {
        console.log('⚠️ [PINLIVE] tunnel nakaam dijalankan:', e && e.message);
        proses = null;
        return;
    }

    proses.on('error', (e) => {
        proses = null;
        console.log('⚠️ [PINLIVE] cloudflared nakaam dijalankan: ' + (e && e.code || '') + ' ' + (e && e.message || ''));
        if (e && e.code === 'EACCES') console.log('   Perbaiki ke sath: chmod +x ' + bin);
        jadwalUlang();
    });

    const baca = (chunk) => {
        buf += chunk.toString();
        if (buf.length > 40000) buf = buf.slice(-8000);
        const m = buf.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
        if (m && !dapat) {
            dapat = true;
            const u = 'wss://' + m[0].slice('https://'.length);
            try {
                fs.mkdirSync(path.dirname(URL_FILE), { recursive: true });
                fs.writeFileSync(URL_FILE, u);
            } catch (e) { }
            console.log('✅ [PINLIVE] tunnel on: ' + u);
        }
    };
    proses.stdout.on('data', baca);
    proses.stderr.on('data', baca);

    proses.on('exit', () => {
        proses = null;
        if (dapat) gagalBeruntun = 0;
        else if (Date.now() - mulai < 5000) gagalBeruntun++;
        // Alamat purana Zaroori hai delete kiya gaya. Agar berkasnya dibiarkan, kartu .spotifyx
        // berikutnya tetap menanam alamat tunnel jo ho chuka mati, aur pemakainya
        // sirf melihat "Menyambung ke server..." baghair penjelasan. Zyada baik
        // kartunya jujur bilang servernya mati.
        try { fs.unlinkSync(URL_FILE); } catch (e) { }
        console.log('🔁 [PINLIVE] tunnel mati.');
        jadwalUlang();
    });

    setTimeout(() => {
        if (proses && !dapat) { try { proses.kill(); } catch (e) { } }
    }, 60000);
}

function nyalakan() {
    if (sudahNyala) return;
    sudahNyala = true;
    if (String(process.env.PINLIVE_TUNNEL || '').toLowerCase() === 'off') {
        console.log('ℹ️ [PINLIVE] PINLIVE_TUNNEL=off — tunnel nahi dinyalakan se sini');
        return;
    }
    relay.saatSiap((aktif) => {
        if (!aktif) {
            console.log('⚠️ [PINLIVE] server pin live nahi jalan — tunnel dilewati');
            return;
        }
        jalankanCloudflared();
    });
}

/** URL relay buat ditanam di kartu, dibaca ulang tiap kartu dibuat (lihat catatan sama di catur-tunnel.js). */
function bacaRelayPin() {
    if (!relay.aktif()) return '';
    try {
        const u = fs.readFileSync(URL_FILE, 'utf8').trim();
        return /^wss?:\/\//.test(u) ? u : '';
    } catch (e) { return ''; }
}

module.exports = { nyalakan, bacaRelayPin, URL_FILE };
    },
    "livenet/pinlive-relay": (module, exports, require) => {
// ===========================================================================
// PINLIVE — server relay
//
// Pola aur mesin WebSocket-nya SENGAJA disalin se lib/catur-relay.js aur
// lib/musiklive-relay.js (server HTTP+WS tulisan sendiri di atas modul bawaan
// Node, baghair paket "ws") supaya konsisten ke sath cara kartu game lain di bot
// ye menembus sandbox WhatsApp: kartu HTML richResponseMessage Nahi Sakta hai
// fetch/<img>/<video> ke URL luar (dekhein note di scrape/richhtml.js) —
// satu-satunya jalan bahir niklein jo terbukti jalan hai WebSocket. Makanya
// thumbnail & tasveer bhara hua Pinterest di sini Nahi bheja gaya sebagai link,
// tapi dipompa sebagai potongan base64 lewat socket jo sama, lalu dirakit
// jadi Blob di kartunya sendiri.
//
// Beda ke sath Spotifylive: nahi maujood hai ruangan "dengerin bareng" - Pinlive
// murni sesi talash+dekhein tasveer sendirian, jadi bagian broadcast/room
// se musiklive-relay.js sengaja nahi disalin ke sini.
//
// Agar port-nya bentrok, feature ye mati sendiri aur bot tetap jalan normal —
// modul ye nahi pernah melempar error ke pemanggilnya.
//
// Istemal hota hai index.js:  require('./lib/pinlive-relay').on karein();
// ===========================================================================

const http = require('http');
const pinHttp = http;
const crypto = require('crypto');
const pinCrypto = crypto;
const { EventEmitter: pinEventsEmitter } = require('events');
const pinEvents = { EventEmitter: pinEventsEmitter };
const axios = require('axios');
const { searchPinterest } = require('livenet/pinterest');

const PINLIVE_PORT = parseInt(process.env.PINLIVE_PORT || '3941', 10);
const PIN_MAKS_PESAN = 400 * 1024;
const PIN_BONGKAH = 120 * 1024;              // ukuran satu potongan base64 tasveer/video
const PIN_MAKS_GAMBAR = 8 * 1024 * 1024;     // limit ukuran tasveer "orig" jo chahte hain diambil
const PIN_MAKS_VIDEO = 20 * 1024 * 1024;     // limit ukuran video pin jo chahte hain diambil
const PIN_MAKS_HASIL = 20;                   // sama ke sath limit istemal hota hai command .pin biasa
const PIN_BATAS_TOTAL_SESI = 200;            // limit atas total pin jo boleh ditumpuk per sesi gulir baghair henti

// ---------------------------------------------------------------------------
// 1. SERVER WEBSOCKET MINIMAL (RFC 6455) — identik pola ke sath catur-relay.js
// ---------------------------------------------------------------------------

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function pinBingkai(opcode, payload) {
    const len = payload.length;
    let head;
    if (len < 126) {
        head = Buffer.allocUnsafe(2);
        head[1] = len;
    } else if (len < 65536) {
        head = Buffer.allocUnsafe(4);
        head[1] = 126;
        head.writeUInt16BE(len, 2);
    } else {
        head = Buffer.allocUnsafe(10);
        head[1] = 127;
        head.writeUInt32BE(0, 2);
        head.writeUInt32BE(len, 6);
    }
    head[0] = 0x80 | opcode;
    return Buffer.concat([head, payload]);
}

/** Bungkus satu koneksi TCP jadi objek mirip soket ws: .send/.close/.on */
function pinSoket(socket) {
    const ws = new pinEvents.EventEmitter();
    ws.readyState = 1;
    ws.alive = true;

    let sisa = Buffer.alloc(0);
    let fragOp = 0;
    let fragBuf = [];
    let fragLen = 0;

    const tulis = (buf) => { try { if (!socket.destroyed) socket.write(buf); } catch (e) { } };

    ws.send = (teks) => {
        if (ws.readyState !== 1) return;
        tulis(pinBingkai(1, Buffer.from(String(teks), 'utf8')));
    };
    ws.ping = () => { if (ws.readyState === 1) tulis(pinBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(pinBingkai(8, p));
        ws.readyState = 3;
        try { socket.end(); } catch (e) { }
    };
    ws.terminate = () => { ws.readyState = 3; try { socket.destroy(); } catch (e) { } };

    const tutupPaksa = (kode) => { try { ws.close(kode); } catch (e) { } ws.terminate(); };

    const pesanUtuh = (opcode, data) => {
        if (opcode === 1) ws.emit('message', data.toString('utf8'));
    };

    socket.on('data', (chunk) => {
        sisa = sisa.length ? Buffer.concat([sisa, chunk]) : chunk;

        while (true) {
            if (sisa.length < 2) break;
            const b0 = sisa[0], b1 = sisa[1];
            const fin = (b0 & 0x80) !== 0;
            const opcode = b0 & 0x0f;
            const bermask = (b1 & 0x80) !== 0;
            let len = b1 & 0x7f;
            let off = 2;

            if (len === 126) {
                if (sisa.length < 4) break;
                len = sisa.readUInt16BE(2); off = 4;
            } else if (len === 127) {
                if (sisa.length < 10) break;
                if (sisa.readUInt32BE(2) !== 0) return tutupPaksa(1009);
                len = sisa.readUInt32BE(6); off = 10;
            }

            if (len > PIN_MAKS_PESAN) return tutupPaksa(1009);
            if (!bermask) return tutupPaksa(1002);
            if (sisa.length < off + 4) break;

            const total = off + 4 + len;
            if (sisa.length < total) break;

            const mask = sisa.slice(off, off + 4);
            const mentah = sisa.slice(off + 4, total);
            const data = Buffer.allocUnsafe(len);
            for (let i = 0; i < len; i++) data[i] = mentah[i] ^ mask[i & 3];
            sisa = sisa.slice(total);

            if (opcode === 8) return tutupPaksa(1000);
            if (opcode === 9) { tulis(pinBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > PIN_MAKS_PESAN) return tutupPaksa(1009);
                fragBuf.push(data);
                if (fin) {
                    const gabung = Buffer.concat(fragBuf, fragLen);
                    const op = fragOp;
                    fragOp = 0; fragBuf = []; fragLen = 0;
                    pesanUtuh(op, gabung);
                }
                continue;
            }

            if (opcode === 1 || opcode === 2) {
                if (fin) { pesanUtuh(opcode, data); continue; }
                fragOp = opcode; fragBuf = [data]; fragLen = len;
                continue;
            }

            return tutupPaksa(1002);
        }
    });

    const selesai = () => {
        if (ws.readyState === 3 && ws.sudahTutup) return;
        ws.sudahTutup = true;
        ws.readyState = 3;
        ws.emit('close');
    };
    socket.on('close', selesai);
    socket.on('end', selesai);
    socket.on('error', () => { try { socket.destroy(); } catch (e) { } selesai(); });

    return ws;
}

function pinKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

// ---------------------------------------------------------------------------
// 2. Talash & PENGAMBILAN Tasveer
// ---------------------------------------------------------------------------

async function pinAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte,
        headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    return Buffer.from(res.data);
}

// Thumbnail grid bheja gaya langsung sebagai data URI (kecil, ~236px) - nahi
// zaroorat hai dipotong-potong seperti tasveer bhara hua. Dicache per URL biar talash
// ulang kata key jo sama nahi menarik ulang tasveer jo ho chuka pernah
// diambil.
const pinThumbCache = new Map();
const PIN_THUMB_CACHE_MAKS = 400;

async function pinAmbilThumb(url) {
    if (!url) return null;
    if (pinThumbCache.has(url)) return pinThumbCache.get(url);
    try {
        const buf = await pinAmbilBytes(url, 1.5 * 1024 * 1024);
        const b64 = 'data:image/jpeg;base64,' + buf.toString('base64');
        if (pinThumbCache.size >= PIN_THUMB_CACHE_MAKS) pinThumbCache.delete(pinThumbCache.keys().next().value);
        pinThumbCache.set(url, b64);
        return b64;
    } catch (e) {
        pinThumbCache.set(url, null);
        return null;
    }
}

// Saran tag di bawah kolom talash karein. Pinterest nahi selalu membocorkan list
// "related searches" jo stabil lewat endpoint jo istemal hota hai di sini, jadi
// dibikin heuristik se kata kuncinya sendiri - nahi hai nateeja scrape asli.
function pinSaranTag(query) {
    const q = String(query || '').trim();
    if (!q) return [];
    const dasar = q.split(/\s+/)[0];
    return [`${q} aesthetic`, `${q} wallpaper`, `${q} hd`, `${dasar} art`].slice(0, 4);
}

async function pinTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return pinKirim(ws, { t: 'pl_err', m: 'Ketik kata kunci dulu.' });
    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL });
        if (!hasil.result.length) {
            return pinKirim(ws, { t: 'pl_kosong', q: query });
        }

        // Save karein nateeja mentah di soket ye - istemal hota hai dobara waqt kartu minta
        // tasveer bhara hua/download karein berdasarkan index, baghair zaroorat hai talash karein ulang.
        ws.pinHasil = hasil.result;
        ws.pinQuery = query;
        // Token halaman lanjutan + list id jo ho chuka pernah bheja gaya -
        // keduanya istemal hota hai pinTanganiLanjut() di bawah waqt kartu gulir
        // sampai bawah aur minta batch pin berikutnya banayein kata key jo
        // sama (dekhein pl_lanjut).
        ws.pinBookmark = hasil.bookmark || null;
        ws.pinIdSet = new Set(hasil.result.map((p) => p.id).filter(Boolean));

        const thumbs = await Promise.all(hasil.result.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil',
            q: query,
            tags: pinSaranTag(query),
            // Kartu istemal karein ye banayein tahu boleh tidaknya auto-muat dobara waqt
            // gulir sampai bawah baghair zaroorat hai nunggu satu percobaan pl_lanjut
            // nakaam dulu.
            habis: !ws.pinBookmark,
            list: hasil.result.map((p, i) => ({
                i,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[i] || null,
                // Sirf penanda maujood hai/tidaknya video (boolean) - URL video
                // aslinya Nahi bheja gaya ke kartu, tetap disimpan di
                // ws.pinHasil server-side, naya diambil pas kartu minta
                // media index ye (sama pola ke sath tasveer "orig").
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] nakaam talash karein:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Pencarian gagal. Coba kata kunci lain.' });
    }
}

// Dipanggil waqt kartu gulir grid sampai (hampir) bawah aur minta batch pin
// BERIKUTNYA banayein kata key jo ho raha on, supaya orangnya nahi
// mentok sirf sakta hai PIN_MAKS_HASIL foto pertama - persis pola "muat dobara"
// feed Pinterest asli, tapi dipicu automatic se gulir kartu (dekhein
// cobaMuatLanjut() di sisi HTML/JS kartunya).
async function pinTanganiLanjut(ws, q) {
    const query = String(q || '').trim();
    // Kartu ho chuka badlein kata key lain (ya abhi nahi pernah talash karein sama
    // sekali) selagi paigham ye di jalan - abaikan diam-diam, mat
    // dianggap error. Sama polanya ke sath pemeriksaan d.q di pinTanganiMedia.
    if (!query || query !== ws.pinQuery) return;

    if (!ws.pinBookmark || (ws.pinHasil || []).length >= PIN_BATAS_TOTAL_SESI) {
        return pinKirim(ws, { t: 'pl_habis', q: query });
    }

    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL, bookmark: ws.pinBookmark });
        // Balasan Pinterest naya sampai baad kata kuncinya berganti dobara -
        // buang, mat disentuh ke ws.pinHasil/ws.pinBookmark sama sekali.
        if (query !== ws.pinQuery) return;

        ws.pinBookmark = hasil.bookmark || null;

        const baru = hasil.result.filter((p) => p.id && !ws.pinIdSet.has(p.id));
        if (!baru.length) {
            // Pinterest kadang balikin isinya pin jo ho chuka pernah bheja gaya
            // waqt bookmark-nya ho chuka mepet ujung list - dianggap ho chuka
            // khatam daripada kartu nampilin "memuat" terus baghair nateeja naya.
            return pinKirim(ws, { t: 'pl_habis', q: query });
        }

        const offsetMulai = ws.pinHasil.length;
        baru.forEach((p) => ws.pinIdSet.add(p.id));
        ws.pinHasil = ws.pinHasil.concat(baru);

        const thumbs = await Promise.all(baru.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil_tambahan',
            q: query,
            habis: !ws.pinBookmark,
            list: baru.map((p, k) => ({
                i: offsetMulai + k,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[k] || null,
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] nakaam muat lanjutan:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Gagal memuat foto berikutnya. Coba gulir lagi.' });
    }
}

// Ambil & bhejein media (tasveer Ya video) bhara hua punya satu pin, dipotong
// jadi bongkahan base64 kayak tasveer sebelumnya - videonya bhi bheja gaya data
// URI lewat WebSocket jo sama (sandbox kartu WhatsApp nahi sakta hai <video
// src="https://...">, dekhein note di kepala file ye).
//
// kind: 'image' | 'video'. Agar kind video tapi pin ye ternyata nahi
// punya video (ya nakaam diambil), automatic balik ke gambarnya (fallback)
// supaya kartu tetap nampilin sesuatu daripada mentok error - aur kartu
// dikasih tahu lewat flag `fallback:true` biar sakta hai kasih paigham jo jujur.
async function pinTanganiMedia(ws, i, kind, karenaGagal, q) {
    const idx = Number(i);
    const daftar = ws.pinHasil || [];
    const pin = daftar[idx];
    if (!pin) return pinKirim(ws, { t: 'pl_err', m: 'Pin tidak ditemukan, coba cari ulang.' });

    const mauVideo = kind === 'video' && !!pin.video;
    const fallbackDariVideo = !!karenaGagal || (kind === 'video' && !pin.video);

    if (!mauVideo && !pin.image) {
        return pinKirim(ws, { t: 'pl_err', m: 'Pin ini tidak punya media yang bisa ditampilkan.' });
    }

    const sumber = mauVideo ? pin.video : pin.image;
    const kindAkhir = mauVideo ? 'video' : 'image';
    const mime = mauVideo ? 'video/mp4' : 'image/jpeg';
    const batas = mauVideo ? PIN_MAKS_VIDEO : PIN_MAKS_GAMBAR;

    pinKirim(ws, { t: 'pl_media_proses', i: idx, kind: kindAkhir, q });
    try {
        const buf = await pinAmbilBytes(sumber, batas);
        const b64 = buf.toString('base64');
        const totalBongkah = Math.ceil(b64.length / PIN_BONGKAH) || 1;

        pinKirim(ws, {
            t: 'pl_media_meta',
            i: idx,
            kind: kindAkhir,
            mime,
            title: pin.title,
            pinner: pin.pinner,
            link: pin.link,
            // URL media aslinya, supaya tombol Salin di kartu sakta hai menyalin
            // alamat foto/video jo Ho raha ditampilkan - nahi hai sirf link
            // halaman Pinterest-nya. Agar pin ye jatuh balik se video ke
            // tasveer, jo terkirim automatic URL gambarnya (ikut `sumber`).
            media: sumber,
            fallback: fallbackDariVideo,
            totalBongkah,
            q
        });

        for (let c = 0; c < totalBongkah; c++) {
            if (ws.readyState !== 1) return;
            pinKirim(ws, { t: 'pl_media_bongkah', i: idx, kind: kindAkhir, c, data: b64.slice(c * PIN_BONGKAH, (c + 1) * PIN_BONGKAH), q });
        }
        pinKirim(ws, { t: 'pl_media_selesai', i: idx, kind: kindAkhir, q });
    } catch (e) {
        console.error('[PINLIVE] nakaam ambil media bhara hua (' + kindAkhir + '):', e && e.message);
        if (mauVideo && pin.image) {
            // Video nakaam diambil (mis. link video ho chuka kedaluwarsa) - koshish karein
            // balik ke tasveer biar kartu nahi mentok khali.
            return pinTanganiMedia(ws, i, 'image', true, q);
        }
        pinKirim(ws, { t: 'pl_err', m: (mauVideo ? 'Video' : 'Gambar') + ' gagal diambil. Coba pin lain.' });
    }
}

// ---------------------------------------------------------------------------
// 3. Key SESI — identik pola ke sath Spotifylive (dekhein note lengkap di
//    lib/musiklive-relay.js). Sengaja Map terpisah, Nahi hai istemal hota hai bareng,
//    supaya key Pinlive aur Spotifylive nahi sakta hai saling dipertukarkan.
// ---------------------------------------------------------------------------
const PIN_UMUR_KUNCI = 30 * 60 * 1000;
const PIN_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const pinKunci = new Map(); // key -> { bot, sampai, buang }

function pinBuatKunci(botNumber, opts) {
    pinBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = pinCrypto.randomBytes(9).toString('base64url');
    pinKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + PIN_UMUR_KUNCI,
        buang: Date.now() + (bebas ? PIN_UMUR_KUNCI_BEBAS : PIN_UMUR_KUNCI)
    });
    return kunci;
}

function pinBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of pinKunci) if ((v.buang || v.sampai) < now) pinKunci.delete(k);
}

function pinPakaiKunci(ws, kunci) {
    const v = pinKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        pinKirim(ws, { t: 'pl_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.pinBot = v.bot;
    ws.pinSampai = v.sampai;
    pinKirim(ws, { t: 'pl_kunci_ok', sampai: v.sampai });
}

// ---------------------------------------------------------------------------
// 4. PENERUS Paigham
// ---------------------------------------------------------------------------

function pinTangani(ws, d) {
    if (d.t === 'pl_kunci') return pinPakaiKunci(ws, d.kunci);
    if (d.t === 'pl_cari') return void pinTanganiCari(ws, d.q);
    if (d.t === 'pl_lanjut') return void pinTanganiLanjut(ws, d.q);
    if (d.t === 'pl_media') return void pinTanganiMedia(ws, d.i, d.kind === 'video' ? 'video' : 'image', false, d.q);
    if (d.t === 'pl_ping') return pinKirim(ws, { t: 'pl_pong', ts: d.ts });
}

// ---------------------------------------------------------------------------
// 5. On karein SERVER
// ---------------------------------------------------------------------------

let pinAktifFlag = false;
let pinStatus = 'belum';
let pinAntreSiap = [];
const pinSemuaSoket = new Set();

function pinTetapkanStatus(st) {
    if (pinStatus !== 'belum') return;
    pinStatus = st;
    pinAktifFlag = (st === 'aktif');
    const antre = pinAntreSiap;
    pinAntreSiap = [];
    for (const fn of antre) { try { fn(pinAktifFlag); } catch (e) { } }
}

function pinNyalakanServer() {
    const srv = pinHttp.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/pinlive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('PINLIVE ok');
        } else { res.writeHead(404); res.end(); }
    });

    srv.on('upgrade', (req, socket) => {
        const kunci = req.headers['sec-websocket-key'];
        if (!kunci || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket') {
            try { socket.destroy(); } catch (e) { }
            return;
        }
        const terima = pinCrypto.createHash('sha1').update(kunci + WS_MAGIC).digest('base64');
        socket.write(
            'HTTP/1.1 101 Switching Protocols\r\n' +
            'Upgrade: websocket\r\n' +
            'Connection: Upgrade\r\n' +
            'Sec-WebSocket-Accept: ' + terima + '\r\n\r\n'
        );
        socket.setNoDelay(true);

        const ws = pinSoket(socket);
        pinSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string' || d.t.slice(0, 3) !== 'pl_') return;
            try { pinTangani(ws, d); }
            catch (e) {
                console.error('[PINLIVE] error:', e && e.message);
                pinKirim(ws, { t: 'pl_err', m: 'Ada yang salah di server. Coba lagi.' });
            }
        });

        ws.on('close', () => { pinSemuaSoket.delete(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [PINLIVE] port ' + PINLIVE_PORT + ' sudah dipakai — fitur pin live mati, fitur lain tetap jalan.');
        } else {
            console.log('⚠️ [PINLIVE] server nakaam:', e && e.message);
        }
        pinTetapkanStatus('gagal');
    });

    srv.listen(PINLIVE_PORT, () => {
        console.log('📌 [PINLIVE] server online siap di port ' + PINLIVE_PORT);
        pinTetapkanStatus('aktif');
    });
    return srv;
}

function pinDetak() {
    const jantung = setInterval(() => {
        for (const ws of pinSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); pinSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of pinSemuaSoket) {
            if (ws.pesanPerDetik > 200) { ws.close(1008); pinSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const ws of pinSemuaSoket) {
            if (ws.pinSampai && ws.pinSampai < now) {
                pinKirim(ws, { t: 'pl_kunci_habis' });
                try { ws.close(); } catch (e) { }
                pinSemuaSoket.delete(ws);
            }
        }
        pinBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let pinSudahNyala = false;

/** Nyalakan server pin live. Aman dipanggil berkali-kali. */
function nyalakan() {
    if (pinSudahNyala) return;
    pinSudahNyala = true;
    pinNyalakanServer();
    pinDetak();
}

/** Sama polanya dengan catur-relay.js/musiklive-relay.js: tunggu listen() selesai baru jawab. */
function saatSiap(fn) {
    if (pinStatus !== 'belum') return fn(pinAktifFlag);
    pinAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci: pinBuatKunci,
    saatSiap,
    aktif: () => pinAktifFlag,
    PORT: PINLIVE_PORT
};
    },
    "livenet/pinterest": (module, exports, require) => {
/*
 * Module scraping khusus untuk pencarian Pin di Pinterest.
 * Dipakai untuk command WhatsApp: .pin <query>
 *
 * Cara kerja: ambil cookie awal dari halaman Pinterest, lalu panggil
 * endpoint internal "BaseSearchResource" milik Pinterest (dipakai oleh
 * fitur search di web mereka sendiri) buat dapetin hasil pencarian pin.
 */

const { CookieJar } = require('tough-cookie');

const PINTEREST_HOST = 'https://id.pinterest.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0';

// Urutan varian video jo zyada disukai - semuanya MP4 langsung (nahi hai
// manifest HLS). Diurutkan se resolusi paling tinggi ke rendah supaya
// kualitasnya bagus tapi tetap wajar banayein bheja gaya lewat WebSocket.
const VIDEO_KEY_PREFERENSI = ['V_720P', 'V_EXP7', 'V_EXP6', 'V_EXP5', 'V_EXP4', 'V_EXP3', 'V_EXP2', 'V_EXP1'];

function bukanManifestHls(key, url) {
    if (!url) return false;
    if (/hls/i.test(key)) return false;
    if (/\.m3u8(\?|$)/i.test(url)) return false;
    return true;
}

/**
 * Pilih URL video MP4 terbaik dari daftar varian video Pinterest.
 * Sengaja MENGHINDARI varian HLS (mis. V_HLSV4/V_HLSV3) karena itu manifest
 * (.m3u8) yang isinya daftar segmen - bukan file video utuh, jadi tidak bisa
 * diputar langsung dari data URI base64 seperti yang dipakai pinlive-relay.
 * @param {object|null|undefined} videoList - pin.videos.video_list dari Pinterest.
 * @returns {string|null}
 */
function pickBestVideoUrl(videoList) {
    if (!videoList || typeof videoList !== 'object') return null;

    for (const key of VIDEO_KEY_PREFERENSI) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    // Fallback: talash karein varian lain apa saja jo nahi hai HLS.
    for (const key of Object.keys(videoList)) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    return null;
}

/**
 * Cari pin di Pinterest berdasarkan kata kunci.
 * @param {string} query - Kata kunci pencarian.
 * @param {object} [opts]
 * @param {number} [opts.limit=20] - Maksimal jumlah hasil yang dikembalikan.
 * @param {string|null} [opts.bookmark=null] - Token halaman lanjutan dari
 *   panggilan sebelumnya (lihat field `bookmark` di hasil kembalian). Kirim
 *   ulang token ini buat dapat batch pin BERIKUTNYA dari kata kunci yang
 *   sama, bukan hasil yang sama diulang - dipakai buat "gulir tanpa habis"
 *   di kartu Pinlive. Kosongkan (default) buat halaman pertama.
 * @returns {Promise<{status:string, code:number, input:string, total:number, result:object[], bookmark:string|null}>}
 */
async function searchPinterest(query, { limit = 20, bookmark = null } = {}) {
    const q = String(query || '').trim();
    if (!q) throw new Error("Query talash wajib diisi.");

    const jar = new CookieJar();

    // 1. Ambil cookie awal se halaman bunyadi Pinterest (dibutuhkan biar request talash dianggap valid)
    const initRes = await fetch(`${PINTEREST_HOST}/`, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'accept-language': 'en-US,en;q=0.9',
        },
    });

    const setCookies = typeof initRes.headers.getSetCookie === 'function' ? initRes.headers.getSetCookie() : [];
    if (setCookies && setCookies.length) {
        for (const c of setCookies) {
            try { await jar.setCookie(c, PINTEREST_HOST); } catch (e) { /* cookie invalid, skip */ }
        }
    }

    const cookieString = await jar.getCookieString(PINTEREST_HOST);

    // 2. Susun payload sesuai format request talash resource Pinterest
    const sourceUrl = '/search/pins/?q=' + encodeURIComponent(q) + '&rs=typed';
    const dataPayload = JSON.stringify({
        options: {
            query: q,
            scope: 'pins',
            appliedProductFilters: '---',
            domains: null,
            user: null,
            seoDrawerEnabled: false,
            applied_unified_filters: null,
            auto_correction_disabled: false,
            journey_depth: null,
            source_id: null,
            source_module_id: null,
            source_url: sourceUrl,
            static_feed: false,
            selected_one_bar_modules: null,
            query_pin_sigs: null,
            page_size: null,
            price_max: null,
            price_min: null,
            query_image_pins: null,
            request_params: null,
            top_pin_ids: null,
            article: null,
            corpus: null,
            customized_rerank_type: null,
            filters: null,
            rs: 'typed',
            redux_normalize_feed: true,
            // Endpoint internal ye (BaseSearchResource) sama seperti jo istemal hota hai
            // Pinterest sendiri banayein "muat dobara" waqt aap gulir ke bawah di web -
            // token bookmark se respons sebelumnya bheja gaya balik lewat array ye
            // supaya sakta hai batch pin BERIKUTNYA. Array khali = halaman pertama.
            bookmarks: bookmark ? [bookmark] : []
        },
        context: {}
    });

    const url = `${PINTEREST_HOST}/resource/BaseSearchResource/get/?source_url=${encodeURIComponent(sourceUrl)}&data=${encodeURIComponent(dataPayload)}&_=${Date.now()}`;

    // 3. Panggil endpoint talash
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'application/json, text/javascript, */*; q=0.01',
            'accept-language': 'en-US,en;q=0.9',
            'accept-encoding': 'gzip, deflate, br, zstd',
            'referer': `${PINTEREST_HOST}/`,
            'x-requested-with': 'XMLHttpRequest',
            'x-app-version': '8048c97',
            'x-pinterest-appstate': 'active',
            'x-pinterest-source-url': '/',
            'x-pinterest-pws-handler': 'www/index.js',
            'screen-dpr': '1.25',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'cookie': cookieString
        },
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = null; }

    const status = data && data.resource_response && data.resource_response.status === 'success' ? 'success' : 'failed';
    const rawResults = (data && data.resource_response && data.resource_response.data && data.resource_response.data.results) || [];

    // Token banayein batch berikutnya. Pinterest naruhnya di beberapa lokasi
    // tergantung versi endpoint - dicoba berurutan. Waqt nateeja Sahi-Sahi
    // khatam, Pinterest balikin string "-end-" (nahi hai null/khali), jadi wo
    // sengaja disamakan ke sath "nahi maujood hai dobara".
    const bookmarkMentah =
        (data && data.resource_response && data.resource_response.bookmark) ||
        (data && data.resource_response && data.resource_response.data && data.resource_response.data.bookmark) ||
        null;
    const bookmarkLanjut = (bookmarkMentah && bookmarkMentah !== '-end-') ? bookmarkMentah : null;

    const result = rawResults
        .map((pin) => ({
            id: pin.id,
            title: pin.grid_title || pin.title || null,
            description: pin.description || null,
            // "orig" istemal hota hai banayein unduhan/tampilan bhara hua (sakta hai beberapa MB).
            image: (pin.images && pin.images.orig && pin.images.orig.url) || null,
            // "thumb" sirf banayein grid talash - jauh zyada kecil, supaya kartu
            // Pinlive nahi zaroorat hai menarik tasveer orig sirf banayein kotak kecil.
            // Pinterest biasanya punya beberapa varian ukuran; ambil jo paling
            // kecil jo tersedia, naya naik agar nahi maujood hai.
            thumb: (pin.images && (
                (pin.images['236x'] && pin.images['236x'].url) ||
                (pin.images['474x'] && pin.images['474x'].url) ||
                (pin.images['170x'] && pin.images['170x'].url) ||
                (pin.images.orig && pin.images.orig.url)
            )) || null,
            link: pin.link || null,
            domain: pin.domain || null,
            pinner: (pin.pinner && pin.pinner.full_name) || null,
            username: (pin.pinner && pin.pinner.username) || null,
            likes: (pin.reaction_counts && pin.reaction_counts['1']) || 0,
            created_at: pin.created_at || null,
            // Sebagian pin punya video (pin.videos.video_list, beberapa resolusi).
            // Istemal hota hai banayein feature .pinx video - dekhein pickBestVideoUrl() di
            // bawah. PENTING: zaroori hai MP4 langsung, Nahi hai manifest HLS (.m3u8),
            // kyunke videonya bheja gaya lewat WebSocket sebagai data URI
            // (base64 utuh) - <video> nahi sakta hai memutar manifest HLS se
            // data URI (butuh hls.js/native HLS Safari banayein streaming
            // segmen), jadi agar kepilih HLS video-nya kelihatan "ga sakta hai"
            // diputar sama sekali.
            video: pickBestVideoUrl(pin.videos && pin.videos.video_list) || null,
        }))
        .filter((r) => r.image)
        .slice(0, limit);

    return {
        status,
        code: res.status,
        input: q,
        total: result.length,
        result,
        // null artinya mat diminta dobara (query ye ho chuka nahi punya
        // halaman lanjutan) - pemanggil (pinlive-relay.js) memakai ye banayein
        // tahu kapan zaroori hai berhenti auto-muat & bilang "ho chuka khatam".
        bookmark: bookmarkLanjut,
    };
}

module.exports = { searchPinterest, pickBestVideoUrl };
    },
    "livenet/cloudflared": (module, exports, require) => {
// ===========================================================================
// AUTO CLOUDFLARED — Download & install cloudflared automatic
// Istemal hota hai oleh sab tunnel (ytlive, spotifylive, pinlive)
// Nahi zaroorat hai wget/curl manual — download istemal karein https bawaan Node.js
// ===========================================================================

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');


// Lokasi cloudflared jo akan didownload
const CLOUDFLARED_PATH = path.join(process.cwd(), 'cloudflared');

// URL download cloudflared linux amd64
const CLOUDFLARED_ARCH = process.arch === 'arm64' ? 'arm64' : process.arch === 'arm' ? 'arm' : 'amd64';
const CLOUDFLARED_URL = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-' + CLOUDFLARED_ARCH;

function sudahAda() {
    try {
        if (!fs.existsSync(CLOUDFLARED_PATH)) return false;
        fs.accessSync(CLOUDFLARED_PATH, fs.constants.X_OK);
        return true;
    } catch (e) {
        return false;
    }
}

function downloadFile(url, tujuan, redirect = 0) {
    return new Promise((selesai, gagal) => {
        if (redirect > 5) return gagal(new Error('Terlalu banyak redirect'));

        https.get(url, { headers: { 'User-Agent': 'cloudflared-installer/1.0' } }, (res) => {
            // Ikuti redirect
            if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) {
                const loc = res.headers.location;
                res.resume();
                if (!loc) return gagal(new Error('Redirect baghair Location header'));
                return downloadFile(loc, tujuan, redirect + 1).then(selesai).catch(gagal);
            }

            if (res.statusCode !== 200) {
                res.resume();
                return gagal(new Error('HTTP ' + res.statusCode));
            }

            const file = fs.createWriteStream(tujuan);
            let total = 0;
            res.on('data', (d) => { total += d.length; });
            res.pipe(file);
            file.on('finish', () => {
                file.close();
                selesai(total);
            });
            file.on('error', (e) => {
                try { fs.unlinkSync(tujuan); } catch (x) { }
                gagal(e);
            });
        }).on('error', gagal);
    });
}

async function pastikanCloudflared() {
    if (process.platform !== 'linux') {
        console.log('ℹ️ [AUTO-CF] auto-download sirf ke liye Linux. Pasang cloudflared manual ya isi environment variable CLOUDFLARED_BIN.');
        return null;
    }
    if (sudahAda()) {
        console.log('✅ [AUTO-CF] cloudflared ho chuka maujood hai di ' + CLOUDFLARED_PATH);
        return CLOUDFLARED_PATH;
    }

    console.log('⬇️  [AUTO-CF] cloudflared nahi ketemu, download automatic...');
    try {
        const bytes = await downloadFile(CLOUDFLARED_URL, CLOUDFLARED_PATH);
        fs.chmodSync(CLOUDFLARED_PATH, 0o755);
        console.log('✅ [AUTO-CF] cloudflared kamyab didownload (' + Math.round(bytes / 1048576) + ' MB)');
        return CLOUDFLARED_PATH;
    } catch (e) {
        console.error('❌ [AUTO-CF] nakaam download cloudflared:', e.message);
        return null;
    }
}

module.exports = { pastikanCloudflared, CLOUDFLARED_PATH };
    },
    "htmlcard": (module, exports, require) => {
// Pengirim kartu HTML (rich response) ke liye Haimiya.
// Kartu statis: sab data ditanam di HTML, baghair fetch (sandbox WA memblokir jaringan).
const DEFAULT_BOT_JID = "867051314767696@bot"
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8]
const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("")
const randomResponseId = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`

function buildRichHtmlPayload(html, title = "Card", opts = {}) {
  // opts.quoted = objek paigham (m) jo chahte hain di-reply: kutipannya tampil di mein kartu, seperti balasan biasa
  const q = require('./dquote').quoteOf(opts.quoted), qCtx = q && q.message ? { stanzaId: q.key.id, participant: q.key.participant || q.sender, remoteJid: q.chat, quotedMessage: q.message } : {}
  return {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: { capabilityMetadata: { capabilities: KAPABILITAS } } },
    botForwardedMessage: { message: { richResponseMessage: {
      messageType: 1,
      submessages: [{ messageType: 2, messageText: title }],
      unifiedResponse: { data: Buffer.from(JSON.stringify({
        response_id: randomResponseId(),
        sections: [{ view_model: { primitive: { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: html, trusted_sources: [] }, __typename: "GenAISingleLayoutViewModel" } }],
      })).toString("base64") },
      contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: DEFAULT_BOT_JID }, forwardOrigin: 4, ...qCtx },
    } } },
  }
}

async function sendHtmlCard(sock, m, html, title, emoji = "✨", opts = {}) {
  try {
    await sock.relayMessage(m.chat, buildRichHtmlPayload(html, title, opts), {})
    try { await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }) } catch {}
    return true
  } catch (err) {
    console.error(`[HTMLCARD:${title}] nakaam bhejein:`, err.message)
    await sock.sendMessage(m.chat, { text: "❌ Kartu nakaam bheja gaya. Feature ye butuh WhatsApp versi terbaru." }, { quoted: m })
    return false
  }
}

const safeJson = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028|\u2029/g, "")
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

const BASE_CSS = String.raw`
:root{--bg:#070914;--card:#12162b;--card2:#1b2040;--ink:#fff;--soft:#98a2cc;--line:#2a3158;--acc:#8b5cf6;--acc2:#22d3ee;--warn:#f59e0b;--red:#ef4444;--blue:#38bdf8;--sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
.stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
.app{width:100%;max-width:380px;border-radius:16px;overflow:hidden;position:relative;background:linear-gradient(160deg,#1c1446 0%,#0d1124 45%,var(--bg) 100%);box-shadow:0 18px 40px rgba(0,0,0,.55);padding:14px 12px 16px;}
.top{display:flex;align-items:center;gap:9px;margin-bottom:12px;}
.logo{width:30px;height:30px;border-radius:9px;background:var(--acc);flex:none;display:flex;align-items:center;justify-content:center;font-size:16px;}
.meta{min-width:0;flex:1;}
.title{font-size:14px;font-weight:800;}
.sub{font-size:10.5px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none;}
.chips::-webkit-scrollbar{display:none;}
.chip{flex:none;border:1px solid var(--line);background:var(--card);color:var(--soft);border-radius:20px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;}
.chip.on{background:var(--acc);border-color:var(--acc);color:#ffffff;}
.btn{border:0;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:800;cursor:pointer;background:var(--acc);color:#ffffff;}
.btn.alt{background:var(--card2);color:var(--ink);border:1px solid var(--line);}
.btn.red{background:var(--red);color:#fff;}
.inp{width:100%;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:var(--ink);font-size:14px;outline:none;font-family:var(--sys);}
.inp:focus{border-color:var(--acc);}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;}
.row{display:flex;gap:8px;align-items:center;}
.muted{color:var(--soft);font-size:11px;}
.hide{display:none!important;}
`;

module.exports = { buildRichHtmlPayload, sendHtmlCard, safeJson, escapeHtml, BASE_CSS }
    },
    "dquote": (module, exports, require) => {
// kutipan ke liye kartu HTML: istemal karein paigham user apa adanya (header palsu bisnis nahi istemal hota hai)
const quoteOf = (q) => { try { return q && q.key && q.message && q.chat ? q : null } catch { return null } }
module.exports = { quoteOf, apply: (o) => o, enabled: () => false }
    },
    "cards/pinlive": (module, exports, require) => {
    // ===========================================================================
    // KARTU PINLIVE — talash karein & dekhein tasveer Pinterest langsung di mein kartu
    //
    // Pola SENGAJA disalin se buildMusikLiveHtml di atas: satu WebSocket ke
    // relay-nya sendiri (lib/pinlive-relay.js), URL dibaca ulang tiap kartu
    // banaya gaya lewat bacaRelayPin() kyunke alamat trycloudflare berubah tiap
    // tunnel restart. Nahi maujood hai ruangan "bareng" seperti Spotifylive - Pinlive
    // murni sesi talash karein+dekhein sendirian.
    //
    // Thumbnail & tasveer bhara hua Nahi sakta hai dimuat lewat <img src="https://...">
    // biasa - sandbox kartu WA memblokir permintaan jaringan biasa (dekhein
    // note di scrape/richhtml.js). Makanya keduanya bheja gaya lewat WebSocket
    // jo sama (thumbnail langsung sebagai data URI, tasveer bhara hua dipotong jadi
    // beberapa bongkah base64), lalu kartu ye merakitnya jadi <img>/Blob URL.
    //
    // Tampilan meniru gaya app Pinterest: kolom talash karein + tombol "Talash karein" merah, deret
    // chip tag saran, grid dua kolom, aur layar detail ke sath penghitung index,
    // tombol salin link, aur tombol download karein. Naik/turun istemal hota hai banayein pindah kartu
    // (nahi hai gulir jari) - alasannya sama ke sath kenapa Spotifylive istemal karein tombol
    // banayein list gana: gulir jari nahi sakta hai diandalkan di mein kartu WA.
    // ===========================================================================

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function buildPinLiveHtml(opts = {}) {
        const botName = escapeHtml(opts.botName || 'Bot');
        const playerName = escapeHtml(opts.playerName || 'Kamu');

        const relayUrl = String(opts.relayUrl || '').trim();
        const konfig = JSON.stringify({
            url: /^wss?:\/\//.test(relayUrl) ? relayUrl : '',
            nama: opts.playerName || 'Pemain',
            // Key sesi 30 minute. Banaya gaya bot lewat pinliveRelay.buatKunci(), aur
            // server memutus sambungan begitu kuncinya lewat masa berlaku.
            kunci: String(opts.kunci || '')
        });

        return `
    <style>
    :root{
      --bg:#0b0b0b; --card:#141414; --card-2:#1c1c1c;
      --ink:#ffffff; --ink-soft:#b8b8b8; --muted:#8a8a8a;
      --red:#e60023; --red-hi:#ff2440; --line:#2a2a2a;
      --sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
    }
    *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
    html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
    .stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
    
    .app{
      width:100%;max-width:380px;border-radius:16px;overflow:hidden;position:relative;
      background:linear-gradient(180deg,#232323 0%,#161616 26%,var(--bg) 62%);
      box-shadow:0 18px 40px rgba(0,0,0,.55);
      padding:14px 12px 16px;
    }
    
    /* ---------- header ---------- */
    .top{display:flex;align-items:center;gap:9px;margin-bottom:12px;}
    .top__logo{width:24px;height:24px;border-radius:50%;background:var(--red);flex:none;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#fff;}
    .top__meta{min-width:0;flex:1;}
    .top__title{font-size:13px;font-weight:800;letter-spacing:.01em;}
    .top__sub{font-size:10.5px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
    .top__badge{font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--red-hi);border:1px solid rgba(230,0,35,.45);border-radius:20px;padding:3px 8px;flex:none;}
    
    .status{font-size:10.5px;color:var(--muted);margin-bottom:10px;min-height:13px;transition:color .2s;}
    .status.wait{color:#e0b34d;}
    .status.bad{color:#ff6b6b;}
    
    /* ---------- kolom cari ---------- */
    .searchbar{display:flex;gap:8px;margin-bottom:10px;}
    .searchbar input{
      flex:1;min-width:0;background:var(--card-2);border:1px solid var(--line);border-radius:24px;
      padding:10px 14px;color:var(--ink);font-size:13px;outline:none;
    }
    .searchbar input::placeholder{color:var(--muted);}
    .searchbar button{
      flex:none;background:var(--red);color:#fff;border:none;border-radius:24px;
      padding:0 18px;font-size:12.5px;font-weight:800;cursor:pointer;
    }
    .searchbar button:active{background:var(--red-hi);}
    .searchbar button:disabled{opacity:.5;}
    
    .tags{display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:2px;scrollbar-width:none;}
    .tags::-webkit-scrollbar{display:none;}
    .tag{
      flex:none;background:var(--card-2);border:1px solid var(--line);color:var(--ink-soft);
      font-size:10.5px;font-weight:600;border-radius:16px;padding:6px 11px;cursor:pointer;white-space:nowrap;
    }
    .tag:active{background:#292929;}
    
    /* ---------- grid hasil ----------
       Dulu dipaging 6/halaman lewat tombol naik/turun (gulir jari dianggap
       tidak diandalkan di kartu WA). Sekarang grid-nya sendiri yang jadi area
       gulir (overflow-y:auto internal, BUKAN gulir dokumen/halaman penuh) -
       nested scroll begini jauh lebih konsisten ditangkap webview kartu
       dibanding gulir di level halaman, dan tetap dilengkapi kartu yang masuk
       dengan animasi halus (bukan main ganti isi tiba-tiba/kaku). Waktu gulir
       sampai (hampir) dasar, kartu otomatis minta batch pin berikutnya ke
       server (lihat cobaMuatLanjut) - jadi tidak mentok cuma di sejumlah kecil
       foto pertama saja. */
    .gridwrap{position:relative;}
    .grid{
      display:grid;grid-template-columns:1fr 1fr;gap:8px;min-height:120px;
      /* Piksel, BUKAN vh. Di WebView kartu WA tinggi viewport ditentukan isi
         kartu bukan layar HP, jadi 58vh bikin grid-nya kependekan - cuma
         kebagian dua baris foto. 560px kira-kira 4 baris, mirip galeri
         Pinterest di HP. */
      max-height:560px;overflow-y:auto;overscroll-behavior:contain;
      scroll-behavior:smooth;-webkit-overflow-scrolling:touch;
      padding-bottom:2px;
    }
    .grid::-webkit-scrollbar{width:4px;}
    .grid::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px;}
    
    /* sepasang tombol kecil naik/turun di bawah grid - gulir jari kadang tidak
       diambil webview kartu WA (kena rebut daftar pesan), jadi ini jalan
       cadangan yang selalu bisa dipakai. Cuma muncul kalau grid-nya memang
       lebih tinggi dari area yang kelihatan (lihat is-on di gulirGrid()). */
    .grid-gulir{display:none;align-items:center;justify-content:center;gap:8px;margin:6px 0 2px;}
    .grid-gulir.is-on{display:flex;}
    .grid-gulir button{
      width:26px;height:22px;border:none;border-radius:7px;cursor:pointer;padding:0;
      background:var(--card-2);border:1px solid var(--line);color:var(--ink-soft);
      font-size:10px;line-height:1;display:flex;align-items:center;justify-content:center;
    }
    .grid-gulir button:active{background:#292929;}
    .grid-gulir button:disabled{opacity:.3;}
    .grid-gulir__info{font-size:10px;color:var(--muted);min-width:26px;text-align:center;}
    .pin-card{
      border-radius:12px;overflow:hidden;background:var(--card-2);border:1px solid var(--line);
      cursor:pointer;position:relative;aspect-ratio:3/4;
      opacity:0;transform:translateY(12px) scale(.97);
      transition:opacity .34s ease, transform .34s ease;
    }
    .pin-card.masuk{opacity:1;transform:translateY(0) scale(1);}
    .pin-card img{width:100%;height:100%;object-fit:cover;display:block;}
    .pin-card .ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:10px;}
    .pin-card .cap{
      position:absolute;left:0;right:0;bottom:0;padding:14px 8px 6px;
      background:linear-gradient(180deg,transparent,rgba(0,0,0,.75));
      font-size:9.5px;color:#fff;font-weight:600;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
    .pin-card .vbadge{
      position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;
      background:rgba(20,20,20,.75);color:#fff;font-size:9px;display:flex;align-items:center;justify-content:center;
    }
    
    /* status di bawah grid: "memuat foto lain..." atau "sudah semua ditampilkan" */
    .gridstatus{font-size:10.5px;color:var(--muted);text-align:center;padding:9px 4px 2px;min-height:15px;}
    .gridstatus .dot{display:inline-block;width:4px;height:4px;border-radius:50%;background:var(--muted);margin-left:3px;animation:pinDot 1s infinite ease-in-out;}
    .gridstatus .dot:nth-child(2){animation-delay:.15s;}
    .gridstatus .dot:nth-child(3){animation-delay:.3s;}
    @keyframes pinDot{0%,80%,100%{opacity:.25;transform:translateY(0);}40%{opacity:1;transform:translateY(-2px);}}
    
    .empty,.hint{font-size:11.5px;color:var(--muted);text-align:center;padding:26px 10px;}
    
    /* ---------- layar detail ---------- */
    .detail{position:absolute;inset:0;background:var(--bg);border-radius:16px;display:none;flex-direction:column;padding:12px;z-index:20;}
    .detail.show{display:flex;}
    .detail__top{display:flex;align-items:center;gap:8px;margin-bottom:10px;}
    .detail__back{flex:none;width:28px;height:28px;border-radius:50%;background:var(--card-2);border:1px solid var(--line);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;}
    .detail__count{flex:1;text-align:center;font-size:11.5px;color:var(--ink-soft);font-weight:700;}
    .detail__copy{flex:none;height:28px;border-radius:14px;background:var(--red);color:#fff;border:none;padding:0 12px;font-size:11px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:5px;}
    .detail__copy:disabled{opacity:.55;}
    
    .detail__stage{flex:1;position:relative;border-radius:12px;overflow:hidden;background:var(--card-2);display:flex;align-items:center;justify-content:center;}
    .detail__stage img,.detail__stage video{width:100%;height:100%;object-fit:contain;display:block;opacity:0;transition:opacity .28s ease;}
    .detail__stage img.masuk,.detail__stage video.masuk{opacity:1;}
    .detail__stage .loading{font-size:11px;color:var(--ink-soft);}
    .detail__nav{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:8px;}
    .detail__nav button{width:34px;height:34px;border-radius:50%;border:none;background:rgba(20,20,20,.82);color:#fff;font-size:15px;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.4);}
    .detail__nav button:disabled{opacity:.35;}
    .detail__caption{margin-top:8px;font-size:10.5px;color:var(--ink-soft);}
    .detail__caption b{color:var(--ink);}
    
    .toast{
      position:absolute;left:50%;bottom:14px;transform:translateX(-50%) translateY(10px);
      background:rgba(20,20,20,.92);border:1px solid var(--line);color:#fff;font-size:11px;font-weight:600;
      padding:8px 14px;border-radius:20px;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:30;
    }
    .toast.show{opacity:1;transform:translateX(-50%) translateY(0);}
    
    .mati{display:none;margin-top:10px;font-size:10.5px;color:#ff8a8a;text-align:center;line-height:1.5;}
    </style>
    
    <div class="stage">
      <div class="app" id="app">
    
        <div class="top">
          <div class="top__logo">P</div>
          <div class="top__meta">
            <div class="top__title">Pinlive — ${botName}</div>
            <div class="top__sub" id="sub">Pencarian gambar Pinterest langsung</div>
          </div>
          <div class="top__badge">LIVE</div>
        </div>
    
        <div class="status" id="status">Menyambung ke server...</div>
    
        <div class="searchbar">
          <input id="in-q" type="text" placeholder="Cari sesuatu di Pinterest..." maxlength="80" />
          <button id="btn-cari">Cari</button>
        </div>
        <div class="tags" id="tags" style="display:none;"></div>
    
        <div class="gridwrap">
          <div class="grid" id="grid"></div>
        </div>
        <div class="grid-gulir" id="grid-gulir">
          <button id="grid-atas" title="Ke atas">▲</button>
          <span class="grid-gulir__info" id="grid-gulir-info"></span>
          <button id="grid-bawah" title="Ke bawah">▼</button>
        </div>
        <div class="gridstatus" id="gstatus" style="display:none;"></div>
        <div class="hint" id="hint">Ketik kata kunci lalu tekan Cari untuk mulai.</div>
    
        <div class="detail" id="detail">
          <div class="detail__top">
            <div class="detail__back" id="d-back">←</div>
            <div class="detail__count" id="d-count">1/1</div>
            <button class="detail__copy" id="d-copy">📋 Salin</button>
          </div>
          <div class="detail__stage" id="d-stage"><span class="loading">Menyiapkan...</span></div>
          <div class="detail__nav">
            <button id="d-up">▲</button>
            <button id="d-down">▼</button>
          </div>
          <div class="detail__caption" id="d-cap"></div>
        </div>
    
        <div class="toast" id="toast"></div>
        <div class="mati" id="mati"><span>Server tidak menjawab.</span></div>
      </div>
    </div>
    
    <script>
    (function(){
      var CFG = ${konfig};
      var $ = function(id){ return document.getElementById(id); };
    
      var ws = null, nyambung = false, ulangSambung = 0, timerSambung = null, sesiMati = false;
    
      var currentList = [];   // {i,title,pinner,link,domain,thumb}
      var currentQuery = '';
    
      // Grid abhi gulir menerus (nahi hai dipaging tombol naik/turun dobara) -
      // habisHasil menandai kata key ye ho chuka nahi punya batch lanjutan di
      // Pinterest sama sekali, sedangMuatLanjut mengunci supaya gulir jo
      // dipicu berkali-kali mein sedetik nahi numpuk beberapa pl_lanjut
      // sekaligus ke server.
      var habisHasil = false;
      var sedangMuatLanjut = false;
    
      var detailOpen = false;
      var detailIndex = -1;
      // true selagi layar detail dobara nunggu batch lanjutan (dipicu se tombol
      // "▼" pas ho chuka di foto terakhir jo termuat) supaya begitu batch wo
      // sampai, kartu sakta hai aage barhein automatic ke foto berikutnya baghair orangnya
      // zaroori hai balik ke grid dulu banayein "mancing" batch wo turun.
      var detailTungguLanjut = false;
      var mediaCache = {};     // i -> {kind:'image'|'video', mime, url, chunks:[], total, diterima}
    
      function setStatus(t, kls){
        var el = $('status');
        el.textContent = t || '';
        el.className = 'status' + (kls ? ' ' + kls : '');
      }
    
      function toast(msg){
        var t = $('toast');
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(function(){ t.classList.remove('show'); }, 1600);
      }
    
      function kirim(o){ try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch(e){} }
    
      function sambung(){
        if (!CFG.url) { setStatus('Alamat server belum siap. Coba lagi sebentar.', 'bad'); return; }
        if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
        setStatus(ulangSambung ? 'Menyambung ulang...' : 'Menyambung ke server...', 'wait');
        try { ws = new WebSocket(CFG.url); } catch(e){ jadwalSambungUlang(); return; }
    
        (function(sock){
          setTimeout(function(){
            if (sock && sock.readyState === 0){ try { sock.close(); } catch(e){} }
          }, 9000);
        })(ws);
    
        ws.onopen = function(){
          kirim({ t:'pl_kunci', kunci: CFG.kunci || '' });
          nyambung = true; ulangSambung = 0;
          setStatus('Tersambung. Ketik kata kunci di atas.', null);
        };
        ws.onclose = function(){ nyambung = false; jadwalSambungUlang(); };
        ws.onerror = function(){ try { ws.close(); } catch(e){} };
        ws.onmessage = function(ev){
          var d; try { d = JSON.parse(ev.data); } catch(e){ return; }
          if (!d || String(d.t).slice(0,3) !== 'pl_') return;
          terima(d);
        };
      }
    
      function jadwalSambungUlang(){
        if (sesiMati) return;
        if (timerSambung || !CFG.url) return;
        ulangSambung++;
        var jeda = Math.min(1000 * ulangSambung, 8000);
        if (ulangSambung >= 3){
          setStatus('Server tidak menjawab. Kartu ini mungkin kedaluwarsa.', 'bad');
          $('mati').style.display = '';
          $('mati').firstElementChild.textContent = 'Alamat server di kartu ini sudah tidak hidup - alamatnya berubah tiap bot restart, jadi kartu lama (apalagi hasil diteruskan) tidak bisa nyambung lagi. Kirim ulang perintah .pinx buat dapat kartu baru.';
        } else {
          setStatus('Koneksi putus. Mencoba lagi...', 'bad');
        }
        timerSambung = setTimeout(function(){ timerSambung = null; sambung(); }, jeda);
      }
    
      function terima(d){
        if (d.t === 'pl_kunci_ok') { return; }
        if (d.t === 'pl_kunci_habis') {
          sesiMati = true;
          setStatus('Sesi kartu ini sudah habis.', 'bad');
          $('mati').style.display = '';
          $('mati').firstElementChild.textContent = 'Sesi kartu ini berlaku 30 menit dan sudah habis. Kirim .pinx lagi buat kartu baru.';
          return;
        }
        if (d.t === 'pl_err') {
          setStatus(d.m || 'Terjadi kesalahan.', 'bad');
          $('btn-cari').disabled = false;
          // Nakaam di tengah auto-muat-aage barhein (baik dipicu gulir grid maupun
          // tombol "▼" di layar detail) - lepas kuncinya abhi bhi
          // daripada nunggu limit waqt jaga-jaga di cobaMuatLanjut, supaya
          // orangnya sakta hai langsung koshish karein gulir/tekan dobara.
          if (sedangMuatLanjut) { sedangMuatLanjut = false; sembunyikanStatusGrid(); }
          if (detailTungguLanjut) { detailTungguLanjut = false; renderDetailFrame(); }
          return;
        }
        if (d.t === 'pl_kosong') {
          $('btn-cari').disabled = false;
          currentList = [];
          habisHasil = true;
          sedangMuatLanjut = false;
          $('grid').innerHTML = '';
          sembunyikanStatusGrid();
          $('hint').style.display = '';
          $('hint').textContent = 'Tidak ada hasil untuk "' + d.q + '". Coba kata kunci lain.';
          return;
        }
        if (d.t === 'pl_hasil') { onHasil(d); return; }
        if (d.t === 'pl_hasil_tambahan') { onHasilTambahan(d); return; }
        if (d.t === 'pl_habis') { onHabis(d); return; }
        if (d.t === 'pl_media_proses') { onMediaProses(d); return; }
        if (d.t === 'pl_media_meta') { onMediaMeta(d); return; }
        if (d.t === 'pl_media_bongkah') { onMediaBongkah(d); return; }
        if (d.t === 'pl_media_selesai') { onMediaSelesai(d); return; }
      }
    
      function onHasil(d){
        $('btn-cari').disabled = false;
        currentQuery = d.q;
        currentList = d.list || [];
        habisHasil = !!d.habis;
        sedangMuatLanjut = false;
        $('sub').textContent = 'Hasil untuk "' + d.q + '" (' + currentList.length + ')';
        setStatus('Ketuk salah satu gambar untuk melihat penuh.', null);
        $('hint').style.display = 'none';
    
        // PENTING: bersihkan cache media & band karein layar detail tiap nateeja
        // talash naya datang. Baghair ye, index (0,1,2,...) istemal hota hai ulang
        // tiap talash naya, jadi agar sebelumnya pernah kholein detail index 0
        // di kata key purana, kartu sakta hai nampilin tasveer/video Purana wo dobara
        // waqt index 0 dibuka di nateeja talash jo naya - caption sahi
        // (diambil se currentList terbaru) tapi gambarnya nyasar punya jo
        // purana.
        mediaCache = {};
        if (detailOpen) tutupDetail();
    
        var tagsEl = $('tags');
        tagsEl.innerHTML = '';
        (d.tags || []).forEach(function(tag){
          var chip = document.createElement('div');
          chip.className = 'tag';
          chip.textContent = tag;
          chip.onclick = function(){ $('in-q').value = tag; mulaiCari(tag); };
          tagsEl.appendChild(chip);
        });
        tagsEl.style.display = (d.tags && d.tags.length) ? 'flex' : 'none';
    
        var grid = $('grid');
        grid.innerHTML = '';
        grid.scrollTop = 0;
        sembunyikanStatusGrid();
        tambahKartu(currentList);
        if (habisHasil) tampilkanStatusHabis();
        gulirGrid.perbarui();
      }
    
      // Bikin satu elemen kartu pin banayein grid - dipisah se tambahKartu supaya
      // sakta hai istemal hota hai baik waqt render nateeja talash naya maupun waqt
      // menyisipkan batch izafi nateeja gulir ke bawah (pl_hasil_tambahan).
      function buatKartuPin(p){
        var card = document.createElement('div');
        card.className = 'pin-card';
        if (p.thumb) {
          var img = document.createElement('img');
          img.src = p.thumb;
          card.appendChild(img);
        } else {
          var ph = document.createElement('div');
          ph.className = 'ph';
          ph.textContent = 'Gagal muat';
          card.appendChild(ph);
        }
        if (p.video) {
          var vb = document.createElement('div');
          vb.className = 'vbadge';
          vb.textContent = '▶';
          card.appendChild(vb);
        }
        if (p.title) {
          var cap = document.createElement('div');
          cap.className = 'cap';
          cap.textContent = p.title;
          card.appendChild(cap);
        }
        card.onclick = function(){ bukaDetail(p.i); };
        return card;
      }
    
      // Add karein kartu ke grid Baghair membuang isi jo ho chuka maujood hai (istemal hota hai baik
      // banayein render awal maupun nyisip batch naya pas gulir sampai bawah), lalu
      // kasih animasi dakhil hon halus (fade + naik dikit) - nahi hai main muncul
      // langsung kaku. Class 'dakhil hon' sengaja shamil kiya gaya sesudah frame
      // berikutnya (double rAF) supaya browser sempat "melihat" dulu state
      // awalnya (opacity 0) pehle transisi CSS-nya jalan; agar class-nya
      // ditambah di frame jo sama, browser sakta hai menggabungnya jadi satu
      // render aur transisinya nahi kelihatan sama sekali.
      function tambahKartu(list){
        if (!list || !list.length) return;
        var grid = $('grid');
        var elBaru = list.map(function(p){
          var card = buatKartuPin(p);
          grid.appendChild(card);
          return card;
        });
        requestAnimationFrame(function(){
          requestAnimationFrame(function(){
            elBaru.forEach(function(el){ el.classList.add('masuk'); });
          });
        });
      }
    
      function sembunyikanStatusGrid(){
        $('gstatus').style.display = 'none';
      }
      function tampilkanStatusMuat(){
        var el = $('gstatus');
        el.style.display = '';
        el.className = 'gridstatus';
        el.innerHTML = 'Memuat foto lain<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
      }
      function tampilkanStatusHabis(){
        var el = $('gstatus');
        el.style.display = '';
        el.className = 'gridstatus';
        el.textContent = 'Sudah semua foto ditampilkan untuk kata kunci ini.';
      }
    
      // Sepasang tombol kecil "Ke atas"/"Ke bawah" di bawah grid - cadangan
      // banayein gulir jari jo kadang nahi diambil webview kartu WA. Tombolnya
      // sirf tampil agar isi grid memang zyada tinggi se area jo
      // kelihatan, aur off sendiri pas ho chuka mentok atas/bawah. Dipanggil
      // ulang (perbarui) tiap grid digulir aur tiap maujood hai kartu naya dakhil hon.
      function pasangGulirGrid(){
        var el = $('grid');
        function perbarui(){
          var bisa = el.scrollHeight - el.clientHeight > 4;
          $('grid-gulir').className = 'grid-gulir' + (bisa ? ' is-on' : '');
          if (!bisa) return;
          $('grid-atas').disabled = el.scrollTop <= 1;
          $('grid-bawah').disabled = el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
          var hal = Math.max(1, Math.ceil(el.scrollHeight / Math.max(1, el.clientHeight)));
          var kini = Math.min(hal, Math.floor(el.scrollTop / Math.max(1, el.clientHeight)) + 1);
          $('grid-gulir-info').textContent = kini + '/' + hal;
        }
        function geser(arah){
          el.scrollTop += arah * Math.max(80, el.clientHeight - 40);
          setTimeout(perbarui, 260);
        }
        $('grid-atas').addEventListener('click', function(){ geser(-1); });
        $('grid-bawah').addEventListener('click', function(){ geser(1); });
        return { perbarui: perbarui };
      }
      var gulirGrid = pasangGulirGrid();
    
      // Dipanggil waqt grid digulir sampai (hampir) dasar. Terkunci lewat
      // sedangMuatLanjut supaya beberapa event scroll beruntun mein sedetik
      // nahi numpuk beberapa permintaan pl_lanjut sekaligus ke server.
      function cobaMuatLanjut(){
        if (sedangMuatLanjut || habisHasil) return;
        if (!nyambung || !currentQuery || !currentList.length) return;
        sedangMuatLanjut = true;
        tampilkanStatusMuat();
        kirim({ t:'pl_lanjut', q: currentQuery });
        // Jaga-jaga agar balasannya nyasar/hilang total (mis. koneksi putus
        // persis waqt wo, baghair sempat bhejein pl_err/pl_habis) - lepas key
        // gulirnya sendiri baad beberapa second supaya percobaan berikutnya
        // abhi bhi sakta hai jalan. Agar ternyata ho chuka dijawab zyada dulu (lewat
        // onHasilTambahan/onHabis/pl_err), flag-flag ye ho chuka balik false
        // duluan jadi blok di bawah nahi melakukan apa-apa.
        setTimeout(function(){
          sedangMuatLanjut = false;
          if (detailTungguLanjut) {
            detailTungguLanjut = false;
            renderDetailFrame();
            toast('Gagal memuat foto berikutnya. Coba lagi.');
          }
        }, 12000);
      }
    
      $('grid').addEventListener('scroll', function(){
        var g = $('grid');
        if (g.scrollTop + g.clientHeight >= g.scrollHeight - 90) cobaMuatLanjut();
        gulirGrid.perbarui();
      }, { passive: true });
    
      function onHasilTambahan(d){
        if (d.q !== currentQuery) return;
        sedangMuatLanjut = false;
        var mulaiDari = currentList.length;
        currentList = currentList.concat(d.list || []);
        tambahKartu(d.list || []);
    
        if (d.habis) { habisHasil = true; tampilkanStatusHabis(); }
        else { sembunyikanStatusGrid(); }
        gulirGrid.perbarui();
    
        // Layar detail dobara nunggu batch ye banayein aage barhein automatic (dekhein
        // $('d-down').onclick) - begitu maujood hai foto naya, langsung pindah ke foto
        // pertama se batch barunya baghair orangnya zaroorat hai balik ke grid dulu.
        if (detailOpen && detailTungguLanjut && (d.list || []).length) {
          detailTungguLanjut = false;
          detailIndex = mulaiDari;
          renderDetailFrame();
          mintaMedia(detailIndex);
        } else if (detailOpen) {
          renderDetailFrame(); // total & status tombol "▼" ikut ter-update
        }
      }
    
      function onHabis(d){
        if (d.q !== currentQuery) return;
        sedangMuatLanjut = false;
        habisHasil = true;
        tampilkanStatusHabis();
        if (detailOpen && detailTungguLanjut) {
          detailTungguLanjut = false;
          renderDetailFrame();
          toast('Sudah foto terakhir untuk kata kunci ini.');
        }
      }
    
      function mulaiCari(q){
        q = String(q || '').trim();
        if (!q) return;
        if (!nyambung) { setStatus('Belum tersambung ke server, tunggu sebentar...', 'wait'); return; }
        $('btn-cari').disabled = true;
        setStatus('Mencari "' + q + '"...', 'wait');
        kirim({ t:'pl_cari', q: q });
      }
      $('btn-cari').onclick = function(){ mulaiCari($('in-q').value); };
      $('in-q').addEventListener('keydown', function(ev){ if (ev.key === 'Enter') mulaiCari($('in-q').value); });
    
      // ---------------- detail ----------------
      function bukaDetail(i){
        detailOpen = true;
        detailIndex = i;
        $('detail').classList.add('show');
        renderDetailFrame();
        mintaMedia(i);
      }
      function tutupDetail(){
        detailOpen = false;
        $('detail').classList.remove('show');
        // Hentikan video jo dobara jalan biar nahi nyanyi di belakang layar
        // waqt kartu ditutup.
        var v = $('d-stage').querySelector('video');
        if (v) { try { v.pause(); } catch(e){} }
      }
      $('d-back').onclick = tutupDetail;
    
      function renderDetailFrame(){
        var total = currentList.length;
        $('d-count').textContent = (detailIndex + 1) + '/' + total;
        $('d-up').disabled = (detailIndex <= 0);
        // Tombol "▼" TETAP on di foto terakhir jo ho chuka termuat selama
        // kata key ye abhi bhi mungkin punya batch lanjutan (abhi nahi habisHasil) -
        // menekannya di posisi wo memicu auto-muat lewat handler di bawah,
        // nahi hai sirf dikunci diam agar grid-nya sendiri abhi nahi tahu ho chuka khatam
        // ya abhi nahi.
        $('d-down').disabled = (detailIndex >= total - 1) && habisHasil;
        var p = currentList[detailIndex] || {};
        $('d-cap').innerHTML = (p.title ? '<b>' + escapeHtmlJs(p.title) + '</b><br>' : '') + (p.pinner ? 'oleh ' + escapeHtmlJs(p.pinner) : '');
        // Link pin ho chuka maujood hai se nateeja talash - nahi zaroorat hai nunggu tasveer
        // ya videonya kelar dimuat banayein sakta hai disalin.
        $('d-copy').disabled = !p.link;
      }
    
      function escapeHtmlJs(s){
        return String(s).replace(/[&<>"']/g, function(c){
          return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
        });
      }
    
      $('d-up').onclick = function(){ if (detailIndex > 0) { detailIndex--; renderDetailFrame(); mintaMedia(detailIndex); } };
      $('d-down').onclick = function(){
        if (detailIndex < currentList.length - 1) {
          detailIndex++; renderDetailFrame(); mintaMedia(detailIndex);
          return;
        }
        // Ho chuka di foto terakhir jo termuat. Agar kata kuncinya abhi bhi punya
        // sisa di Pinterest, tarik dulu batch berikutnya di belakang layar lalu
        // aage barhein automatic begitu sampai (dekhein onHasilTambahan) - jadi orangnya
        // nahi zaroorat hai bahir niklein ke grid dulu sirf banayein "mancing" batch berikutnya
        // turun.
        if (habisHasil) { toast('Sudah foto terakhir untuk kata kunci ini.'); return; }
        detailTungguLanjut = true;
        $('d-down').disabled = true;
        toast('Memuat foto berikutnya...');
        cobaMuatLanjut();
      };
    
      $('d-copy').onclick = function(){
        var p = currentList[detailIndex];
        if (!p) return;
    
        // Jo disalin hai URL foto/video jo Ho raha ditampilkan, nahi hai link
        // halaman Pinterest-nya. Alamat media wo naya diketahui baad server
        // bhej raha meta, jadi diambil se cache media - ke sath link halaman
        // sebagai cadangan agar medianya abhi nahi sempat dimuat.
        var c = mediaCache[detailIndex];
        var alamat = (c && c.media) || p.link;
        if (!alamat) { toast('Pin ini tidak punya link sumber.'); return; }
    
        var label = (c && c.media)
          ? (c.kind === 'video' ? 'Link video disalin' : 'Link foto disalin')
          : 'Link pin disalin';
        salinTeks(alamat, function(ok){ toast(ok ? label : 'Nakaam menyalin link'); });
      };
    
      // Koshish karein execCommand('copy') dulu (cara purana, paling luas didukung di
      // webview terbatas kayak kartu interaktif WhatsApp) - naya agar wo
      // nakaam, koshish karein clipboard API modern. PENTING: navigator.clipboard.writeText
      // di sebagian webview sakta hai melempar error LANGSUNG (nahi hai Promise
      // ditolak) begitu dipanggil - jadi zaroori hai dibungkus try/catch bhi,
      // supaya nahi berhenti diam-diam pehle sempat koshish karein cara cadangan.
      function salinTeks(teks, cb){
        cb = cb || function(){};
    
        if (fallbackSalin(teks)) { cb(true); return; }
    
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            var sudahDijawab = false;
            var jawab = function(ok){ if (sudahDijawab) return; sudahDijawab = true; cb(ok); };
            try {
              navigator.clipboard.writeText(teks).then(function(){ jawab(true); }).catch(function(){ jawab(false); });
            } catch(e) { jawab(false); return; }
            setTimeout(function(){ jawab(false); }, 700);
            return;
          }
        } catch(e){}
        cb(false);
      }
    
      function fallbackSalin(teks){
        try {
          var ta = document.createElement('textarea');
          ta.value = teks;
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '0';
          ta.style.opacity = '0';
          ta.setAttribute('readonly', '');
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, teks.length);
          var ok = false;
          try { ok = document.execCommand('copy'); } catch(e) { ok = false; }
          document.body.removeChild(ta);
          return !!ok;
        } catch(e){ return false; }
      }
    
      function mintaMedia(i){
        var stage = $('d-stage');
        var p = currentList[i] || {};
        var kind = p.video ? 'video' : 'image';
        var c = mediaCache[i];
        if (c && c.url) {
          tampilkanMedia(c);
          return;
        }
        stage.innerHTML = '<span class="loading">' + (kind === 'video' ? 'Menyiapkan video...' : 'Menyiapkan gambar...') + '</span>';
        kirim({ t:'pl_media', i: i, kind: kind, q: currentQuery });
      }
    
      // Badlein media di layar detail ke sath crossfade halus (elemen banaya gaya lewat
      // DOM API, nahi hai innerHTML string, supaya sakta hai dipasangi event load/loadeddata
      // banayein memicu class 'dakhil hon' - naya pudar-dakhil hon begitu medianya sahi-sahi
      // siap ditampilkan, nahi hai main muncul kaku begitu src dipasang).
      function tampilkanMedia(c){
        var stage = $('d-stage');
        stage.innerHTML = '';
        var el;
        if (c.kind === 'video') {
          el = document.createElement('video');
          el.src = c.url;
          el.controls = true;
          el.playsInline = true;
          el.preload = 'auto';
        } else {
          el = document.createElement('img');
          el.src = c.url;
        }
        stage.appendChild(el);
    
        var tandaiMasuk = function(){ el.classList.add('masuk'); };
        el.addEventListener(c.kind === 'video' ? 'loadeddata' : 'load', tandaiMasuk, { once: true });
        // Data URI base64 biasanya ho chuka siap mein hitungan milidetik, tapi
        // jaga-jaga agar event load-nya entah kenapa nahi pernah nembak di
        // sebagian webview kartu - paksa tetap muncul lewat timeout singkat
        // supaya gambarnya nahi nyangkut transparan selamanya.
        setTimeout(tandaiMasuk, 400);
      }
    
      function onMediaProses(d){
        // Buang balasan "nyasar" se talash sebelumnya (dekhein note di
        // onHasil) - agar query di balasan ho chuka nahi sama ke sath jo on
        // abhi, abaikan total, mat disentuh cache/tampilan sama sekali.
        if (d.q !== currentQuery) return;
        if (d.i !== detailIndex) return;
        $('d-stage').innerHTML = '<span class="loading">' + (d.kind === 'video' ? 'Menyiapkan video...' : 'Menyiapkan gambar...') + '</span>';
      }
      function onMediaMeta(d){
        if (d.q !== currentQuery) return;
        mediaCache[d.i] = { kind: d.kind, mime: d.mime, media: d.media || null, chunks: new Array(d.totalBongkah), total: d.totalBongkah, diterima: 0, url: null };
        if (d.i === detailIndex && d.fallback) {
          toast(d.kind === 'image' ? 'Video tidak tersedia, menampilkan gambar' : 'Memuat ulang media');
        }
      }
      function onMediaBongkah(d){
        if (d.q !== currentQuery) return;
        var c = mediaCache[d.i];
        if (!c) return;
        c.chunks[d.c] = d.data;
        c.diterima++;
        if (d.i === detailIndex && c.total > 1) {
          var pct = Math.round((c.diterima / c.total) * 100);
          var lbl = $('d-stage').querySelector('.loading');
          if (lbl) lbl.textContent = (c.kind === 'video' ? 'Memuat video... ' : 'Memuat gambar... ') + pct + '%';
        }
      }
      function onMediaSelesai(d){
        if (d.q !== currentQuery) return;
        var c = mediaCache[d.i];
        if (!c) return;
        var b64 = c.chunks.join('');
        c.url = 'data:' + c.mime + ';base64,' + b64;
        c.chunks = null;
        if (d.i === detailIndex) tampilkanMedia(c);
      }
    
      sambung();
    })();
    </script>
    `;
    }

    module.exports = { buildPinLiveHtml };
        }
}

const feature = (module, exports, require) => {
// KARTU LIVE: Pinlive — talash karein & dekhein tasveer/video Pinterest langsung di mein kartu WhatsApp
//   .pinx
const LN = require('../../lib/livenet')
const __tunggu = async (cek, ms) => { const t0 = Date.now(); let v = cek(); while (!v && Date.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 1500)); v = cek() } return v }
const { buildPinLiveHtml } = require('../../lib/cards/pinlive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'pinx',
  alias: [],
  category: 'rich',
  desc: 'Talash karein & dekhein tasveer/video Pinterest langsung di mein kartu WhatsApp',
  run: async ({ sock, m, reply, pushname }) => {
    LN.start()
    if (!LN.pin.aktif()) {
      await reply('Menyiapkan server Pinlive. Pertama kali sakta hai 30-90 second (download kar raha aur menyalakan tunnel), meherbani kar ke intezar karein...')
      if (!(await __tunggu(() => LN.pin.aktif(), 25000))) return reply('Server Pinlive abhi nahi menyala. Check karein log bot: biasanya cloudflared nakaam diunduh ya VPS memblokir GitHub. Pasang manual: cloudflared ke folder bot ya isi CLOUDFLARED_BIN, lalu koshish karein dobara.')
    }
    let relayUrl = LN.pinT.bacaRelayPin()
    if (!relayUrl) relayUrl = await __tunggu(() => LN.pinT.bacaRelayPin(), 90000)
    if (!relayUrl) return reply('Tunnel Pinlive abhi nahi terbentuk. Koshish karein dobara thora; agar tetap nakaam check karein log cloudflared di console bot.')
    const kunci = LN.pin.buatKunci(m.sender, { bebas: false })
    const botName = (sock.user && sock.user.name) || global.namebot || 'Haimiya'
    const html = buildPinLiveHtml({ botName, playerName: pushname || m.sender.split('@')[0], relayUrl, kunci })
    await sendHtmlCard(sock, m, html, `Pinlive - ${botName}`, '📌')
  },
}
    }

dioRegister("rich/pinlive", feature, libs)

let handler = (m, ctx) => dioRun("rich/pinlive", m, ctx)

handler.command = ['pinx']
handler.help = ['pinx']
handler.tags = ['rich']

const __plugin = handler

// satu command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'pinlive', { subs: false })
