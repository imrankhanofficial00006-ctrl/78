// cr: Abdul MD
// Haimiya: save karein nilai global milik bot bunyadi pehle config runtime ye berjalan
const __orig = {}
for (const k of ["owners","ownername","nomorbot","namebot","nameSaluran","idSaluran","creator","versi","paircode","platforms","botMode","grupbot","buttonMode","public","publicTelegram","autoLidToJid","hanyaTerdaftar","wajibDaftar","bebasDaftar","replyCardOn","dbEngine","pconly","gconly","anticall","autoblockpm","autoblockwhitelist","autoblockmsg","autoreactsw","autoreactemoji","autoreadsw","autoreadgc","autoreadpc","autotyping","autorecordvn","multiplier","prefix","mess","fitur","extra","extraFitur","audioMenu","stickerPack","APIs","APIKeys","termai","autoai","premku","tokengh","belipanel","vercel","telegram","optimizer","antiban","qrisStatic","merchantGw","sociabuzz","sewamode","sewaAutoLeave","sewaPlans","storeProducts","storeFetch","thumb"]) if (globalThis[k] !== undefined) __orig[k] = globalThis[k]
import chalk from 'chalk'

// Save karein file ye → bot reload automatic.

// ═══════════════ IDENTITAS ═══════════════
global.owners = []
global.ownername = 'Haimiya'
global.nomorbot = ''
global.namebot = "Haimiya"
global.nameSaluran = "Haimiya | Haimiya Ch."
global.idSaluran = ""
global.creator = "Haimiya Official"
global.versi = "8.0.0"
global.paircode = "HaimiyaY"

// ═══════════════ BOT ═══════════════
global.platforms = { whatsapp: true, telegram: true }   // telegram dilewati agar token khali

// Mode feature: 'all' = sab category on (default). Isi naam folder plugin
// (dekhein folder di mein plugins/, mis. 'store', 'rpg') ke liye membatasi bot
// sirf melayani 1 category wo banayein sab shakhs (owner selalu lolos).
// Sakta hai bhi diganti lewat command .botmode baghair edit file ye.
global.botMode = 'all'

global.grupbot = false           // sirf melayani group di list .grupbot
global.buttonMode = true        // true = mode istemal karein button (menu, store, dll) | false = mode baghair button, sab jadi text biasa
global.public = true           // WhatsApp: true = sab shakhs | false = owner saja
global.publicTelegram = true    // Telegram: true = sab shakhs | false = owner saja
global.autoLidToJid = true      // auto convert LID → JID

global.hanyaTerdaftar = true    // sirf user terdaftar jo disimpan ke database
global.wajibDaftar = true       // sab feature plugin wajib .list dulu
global.bebasDaftar = ['daftar', 'xp-register', 'unreg', 'xp-unregister', 'unregister']   // boleh istemal hota hai baghair list

global.replyCardOn = true       // m.reply tampil sebagai reply card
global.dbEngine = 'sqlite'      // 'sqlite' (automatic JSON agar nakaam) | 'json'
global.pconly = false           // sirf private chat
global.gconly = false           // sirf group
global.anticall = "off"         // off | tolak | block
global.autoblockpm = false        // auto block siapa pun (selain owner) jo chat pribadi ke bot
global.autoblockwhitelist = []   // number jo boleh PM bot baghair diblokir, misaal: ['6281234567890']
global.autoblockmsg = ''         // paigham pehle diblokir (khali = nahi bhejein paigham)

global.autoreactsw = false       // auto react story/status WhatsApp
global.autoreactemoji = '🥰'    // emoji ke liye auto react story
global.autoreadsw = false        // auto dekhein story/status WhatsApp
global.autoreadgc = false        // auto baca paigham group (centang biru)
global.autoreadpc = false        // auto baca paigham private chat (centang biru)
global.autotyping = false         // auto "ho raha mengetik..." waqt maujood hai paigham dakhil hon
global.autorecordvn = true      // auto "ho raha merekam awaz..." waqt maujood hai paigham dakhil hon (agar autotyping bhi true, dipilih acak)

global.multiplier = 38          // RPG: makin besar, level makin sulit
global.prefix = ["", ".", "!", ","]

// global.updateUrl = ""        // link zip ke liye .updatebot
// global.updateToken = ""      // token GitHub (repo private)

global.mess = {
    wait: "Thora intezar karein ya, dobara main urus dulu...",
    owner: "Fitur ini hanya dapat digunakan oleh owner.",
    admin: "Khusus admin. Nanti aku kena omel kalau nekat!",
    premium: "Yang ini khusus premium. Menarik sih, tapi belum bisa~",
    group: "Fitur ini cuma jalan di dalam grup ya!",
    private: "Fitur ini cuma bisa dipakai di private chat ya!"
}

// ═══════════════ Feature Izafi (.setfitur) ═══════════════
// Nyala/mati tiap feature .setfitur sakta hai diatur se sini bhi. Command .setfitur di chat jeet gaye
// atas nilai di sini (sampai di-reset). Opsi lain (pajak, biaya, ghanta, dll) bhi sakta hai diisi di sini.

global.fitur = {
    marketplace: { on: false },        // .market .mjual .mbeli
    eventShop: { on: false },          // .eventshop .eventbuy
    reward: { streak: { on: false } }, // bonus streak .harian/.mingguan
    clan: { on: false },               // .clan
    lbMingguan: { on: false },         // leaderboard mingguan
    antidelete: { on: false },         // paigham delete kiya gaya -> owner/chat asal
    antiedit: { on: false },           // paigham diedit -> owner/chat asal
    antiviewonce: { on: false },       // sekali dekhein -> owner/chat asal
    logCommand: { on: false },         // catat command jo istemal hota hai
    laporanHarian: { on: false },      // ringkasan harian ke owner
    blacklist: { on: false }           // isi lewat .setfitur blacklist add karein ...
}

global.extra = {
    jamBahagia: { on: false },  // hadiah dikali pengali ghanta tertentu
    misi: { on: false },        // misi harian (.misi)
    referral: { on: false }     // undang dost (.invite)
}

global.extraFitur = {
    turnamen: { on: false },  // turnamen mingguan antar clan
    badge: { on: false },     // badge pencapaian user
    trial: { on: false }      // trial premium (.trial)
}

// ═══════════════ MEDIA ═══════════════
global.audioMenu = "https://cdn.zass.in/DtCQB2nUiE.mp3"
global.kthumb = {
    utama: "https://cdn.zass.in/tlQJc8Qp8I.jpg",
    menu: "https://cdn.zass.in/tlQJc8Qp8I.jpg",
    store: "https://cdn.zass.in/IZwNuHsCYw.jpg",
    videoMenu: "https://cdn.zass.in/8yaSI5BefZ.mp4",
    docMenu: "https://cdn.zass.in/ztGCbJeVZV.pdf"
}
global.stickerPack = {
    packname: global.namebot,
    author: `\nMade By Haimiya\nBot: ${global.nomorbot}\n\n\n\n\n\n${global.namebot}`
}

// ═══════════════ API & TOKEN ═══════════════
global.APIs = { yann: '' }
global.APIKeys = { '': 'YOUR-APIKEY' }

// Termai API (plugins/ai/termai-*.js) — key diambil se https://termai.cc, ya env TERMAI_KEY
global.termai = { url: 'https://api.termai.cc', key: process.env.TERMAI_KEY || '' }
global.autoai = { name: global.namebot, aliases: [], persona: '', voice: 'cute voice' }

// Premku (plugins/premku) — key ambil di https://premku.com, ya env PREMKU_API_KEY
global.premku = { apiKey: process.env.PREMKU_API_KEY || '' }

global.tokengh = ""   // GitHub (.setghtoken)

// Reseller Panel — key bhi sakta hai lewat env BELIPANEL_API_KEY
// ambil key se penyedia reseller panel (menu developer)
global.belipanel = {
    url: "https://zanspiwptero.shoppanel.my.id",
    apiKey: process.env.BELIPANEL_API_KEY || process.env.KUREZAPANEL_API_KEY || "",
    panelUrl: ""                // panel default ke liye cekserver / renew (boleh khali)
}

global.vercel = {
    token: process.env.VERCEL_TOKEN || "",
    teamId: ""                  // isi sirf agar deploy ke Team
}

global.telegram = {
    token: "",   // @BotFather ya env TELEGRAM_TOKEN
    owners: [],       // ID number (bhejein /myid ke bot)
    dropPending: true,          // abaikan paigham numpuk waqt bot mati
    maxAgeSec: 0,               // abaikan paigham zyada tua se N second (0 = off)
    registerCommands: true,     // daftarkan /menu, /myid, /ping
    hideCategories: ['rich', 'rpg', 'relationship', 'user', 'fun', 'clan', 'economy'],   // nahi tampil & nahi direspon di Telegram

    // promosi ke sab user jo pernah /start (berhenti lewat /stop)
    promo: {
        enabled: true,
        perDay: 2,              // kali bhejein per din
        minGapHours: 6,         // jarak minimal antar kiriman
        windowStart: 8,         // ghanta bhejein acak (WIB): se ...
        windowEnd: 22,          // ... sampai
        buttons: true           // tombol "Khareedein Panel" & "Menu"
        // texts: ["text 1", "text 2"]   // opsional: badlein text bawaan
    }
}

// ═══════════════ PERFORMA ═══════════════
global.optimizer = {
    maxMsgAgeSec: 0,            // 0 = paigham purana nahi pernah dilewati
    maxPendingPerChat: Infinity,
    memSoftRatio: 1,            // 1 = pembersihan memori nahi pernah jalan
    memHardRatio: 1,
    rssHardRatio: 1,
    connectStuckMs: 86_400_000, // watchdog reconnect waqt "connecting"
    deadSocketMs: 86_400_000,   // watchdog reconnect waqt websocket mati
    tmpMaxAgeMs: 86_400_000,    // file temp delete kiya gaya baad 1 din
    quiet: false
}

global.antiban = {
    minDelayMs: 1200,           // jeda minimum antar paigham
    maxDelayMs: 3200,           // jeda maksimum (acak)
    perMinute: 20,              // maks paigham bahir niklein / minute
    perChatPerMinute: 10        // maks per chat / minute
}

// ═══════════════ PEMBAYARAN ═══════════════
global.qrisStatic = ""

// QRIS GoPay automatic (.order) — token = INTERNAL_TOKEN di Vercel
global.merchantGw = {
    url: "",
    token: "",
    storeName: "Haimiya",
    ttlMin: 10,                 // order hangus agar abhi nahi dibayar (minute)
    graceMin: 45,               // tetap dicek baad hangus (minute)
    pollSec: 8,                 // jeda check karein waqt maujood hai jo ditunggu (second)
    idlePollSec: 30,            // jeda check karein waqt sepi (second)
    notifyIncoming: true,       // notif ke owner tiap paise dakhil hon
    donateMax: 10000000,        // maks donasi per transaksi
    donateChannel: ""           // ID saluran WhatsApp ke liye notif donasi dakhil hon, misaal: "120363xxxxxxxxxxxx@newsletter"
                                // khali = nahi bhejein ke saluran | bot zaroori hai admin/owner saluran, agar nahi hai nahi bheja gaya
}

global.sociabuzz = { username: '' }

// ═══════════════ SEWA BOT ═══════════════
global.sewamode = false         // true = group wajib sewa
global.sewaAutoLeave = false    // true = bahir niklein automatic waqt sewa khatam

// din: null = permanen | istemal karein: .sewa bulanan
global.sewaPlans = [
    { id: "harian",   nama: "1 Hari",   hari: 1,    harga: 2000 },
    { id: "mingguan", nama: "7 Hari",   hari: 7,    harga: 5000 },
    { id: "bulanan",  nama: "30 Hari",  hari: 30,   harga: 10000 },
    { id: "3bulan",   nama: "90 Hari",  hari: 90,   harga: 20000 },
    { id: "permanen", nama: "Permanen", hari: null, harga: 50000 }
]

// ═══════════════ TOKO ═══════════════
// Key = kode produk (.order <kode>) | cat: script / web / jasa / lain
// Opsional: demo (link) | deliver (link/text bhejein automatic baad lunas) | file (naam file di lib/store/script/)
//           url (link script, diambil automatic lalu bheja gaya bot sebagai ZIP baad lunas)
//   url sakta hai: GitHub (repo / tree), GitLab, Google Drive, Dropbox, MediaFire, Pixeldrain, ya link langsung ke file apa saja.
//   Agar file nahi hai ZIP, bot membungkusnya jadi ZIP. Agar `file` bhi diisi, wo jadi naam ZIP (aur cadangan agar URL error).
//   Misaal: "sc-haimiya": { name: "...", qeemat: 25000, cat: "script", url: "https://github.com/user/repo" }
//   Tes baghair khareedein: .tesscript <kode>
// Nilai di sini jeet gaye atas data tersimpan. Stok (.addstok) nahi terpengaruh.
global.storeProducts = {
    "sc-haimiya-update": {
        name: "Script Bot Haimiya Free Update Selamanya",
        price: 20000,
        cat: "script",
        url: "",
        file: "Haimiya-FreeUpdate.zip",
        desc: "Script bot WhatsApp multi device, 2.000+ feature lengkap (RPG, game, download, sticker, AI, group, store, dll)."
    },
    "sc-haimiya-noupdate": {
        name: "Script Bot Haimiya No Update",
        price: 15000,
        cat: "script",
        url: "",
        file: "Haimiya-NoUpdate.zip",
        desc: "Script bot WhatsApp multi device, 2.000+ feature lengkap (RPG, game, download, sticker, AI, group, store, dll)."
    },
    "web-api": {
        name: "Source Website REST API",
        price: 20000,
        cat: "web",
        url: "",
        desc: "Source code website dokumentasi REST API (login, docs endpoint, profil, changelog)."
    },
    "web-toko": {
        name: "Source Website Toko Digital",
        price: 85000,
        cat: "web",
        url: "",
        desc: "Source code website toko produk digital ke sath katalog aur checkout."
    },
    "web-porto": {
        name: "Source Website Portofolio",
        price: 20000,
        cat: "web",
        url: "",
        desc: "Source code website portofolio satu halaman, responsif."
    },
    "jasa-bot": {
        name: "Jasa Pembuatan Bot",
        price: 15000,
        cat: "jasa",
        desc: "Bot WhatsApp sesuai kebutuhanmu. Detail dibahas lewat chat baad order."
    },
    "jasa-web": {
        name: "Jasa Pembuatan Website",
        price: 20000,
        cat: "jasa",
        desc: "Website sesuai kebutuhanmu. Detail dibahas lewat chat baad order."
    },
    "jasa-recode": {
        name: "Jasa Recode & Fix Script",
        price: 10000,
        cat: "jasa",
        desc: "Perbaikan error, penyesuaian feature, ya pindah base script."
    }
}

// Settings ambil script se URL (sab opsional)
global.storeFetch = {
    cacheMin: 30,               // save karein nateeja unduhan (minute); pembeli berikutnya nahi menunggu unduhan dobara
    maxMB: 100,                 // limit ukuran file
    timeoutSec: 120,
    githubToken: ""             // isi agar repo GitHub-nya private
}

// ═══════════════ VPS DIGITALOCEAN ═══════════════
// Token: cloud.digitalocean.com/account/api/tokens (Read & Write)
// Akses: owner, Reseller Panel ke atas, ya number di sellers / ownerPanels
global.kdigitalocean = {
    token: "",
    region: "sgp1",
    sellers: [],                // ["628xxx"]
    ownerPanels: [],            // ["628xxx"]
    // image: "ubuntu-22-04-x64",

    // paket = command (.vps1g1c <host>)
    plans: {
        vps1g1c: { size: "s-1vcpu-1gb", ram: "1GB", cpu: "1 vCPU" },
        vps2g1c: { size: "s-1vcpu-2gb", ram: "2GB", cpu: "1 vCPU" },
        vps2g2c: { size: "s-2vcpu-2gb", ram: "2GB", cpu: "2 vCPU" },
        vps4g2c: { size: "s-2vcpu-4gb", ram: "4GB", cpu: "2 vCPU" },
        vps8g4c: { size: "s-4vcpu-8gb", ram: "8GB", cpu: "4 vCPU" }
    }
}

// ═══════════════ PANEL PTERODACTYL ═══════════════
// plta = Application API (ptla_...) | pltc = Client API (ptlc_...)
global.kpanel = {
    // Server 1
    domain: "",                 // misaal: https://panel.domainmu.com
    plta: "",
    pltc: "",
    egg: 15,
    nest: 5,
    node: 1,
    location: 1,
    docker: "ghcr.io/parkervcp/yolks:nodejs_22",

    // Server 2 (opsional) → .srv21gb, .cadmin2
    domain2: "",
    plta2: "",
    pltc2: "",
    egg2: 15,
    nest2: 5,
    node2: 1,
    location2: 1,
    docker2: "ghcr.io/parkervcp/yolks:nodejs_22",

    // info toko di kartu & struk
    store: {
        name: "Haimiya Panel",
        web: "",
        contact: "",            // misaal: wa.me/628xxxxxxxxxx
        expired: "1 bulan",
        garansi: "15 hari",
        email: "panel.local",   // email akun: username@<ye>
        terms: [
            "Dilarang memakai script DDoS",
            "Dilarang menambah egg tanpa izin pemilik",
            "Dilarang menyalakan 2FA / membuat rusuh",
            "Dilarang menghapus akun admin",
            "Dilarang mengintip / mencuri / mengganti script",
            "Pelanggaran = blacklist dan hukuman lainnya",
            "Simpan data ini sebaik mungkin"
        ]
    },

    // paket = command (.1gb, .2gb, ...) | ram & disk MB, cpu %, 0 = unlimited
    // opsional qeemat (rupiah) → penjualan dakhil hon omset (.panelrekap) & ledger toko
    plans: {
        "1gb":  { ram: 1050,  disk: 3050,  cpu: 30 },
        "2gb":  { ram: 2070,  disk: 2070,  cpu: 60 },
        "3gb":  { ram: 3090,  disk: 3090,  cpu: 90 },
        "4gb":  { ram: 4110,  disk: 4110,  cpu: 120 },
        "5gb":  { ram: 5130,  disk: 5130,  cpu: 150 },
        "6gb":  { ram: 6050,  disk: 6050,  cpu: 180 },
        "7gb":  { ram: 7050,  disk: 7050,  cpu: 210 },
        "8gb":  { ram: 8050,  disk: 8050,  cpu: 240 },
        "9gb":  { ram: 9050,  disk: 9050,  cpu: 270 },
        "10gb": { ram: 10050, disk: 10050, cpu: 300 },
        "unli": { ram: 0,     disk: 0,     cpu: 0 }
    },

    onlyGroup: false            // true = jualan sirf di group
}

// ═══════════════ AUTO RELOAD ═══════════════


// ═══════════════ DIATUR OLEH Haimiya (settings.js) — blok ye menimpa nilai di atas ═══════════════
const __G = globalThis
const __pick = (...v) => v.find((x) => x !== undefined && x !== null && x !== '')
global.namebot = __pick(__G.botname, 'Haimiya')
global.ownername = __pick(__G.ownername, 'Haimiya')
global.creator = global.ownername
global.nameSaluran = global.namebot
global.idSaluran = __pick(__G.channel, '')
global.paircode = ''
global.platforms = { whatsapp: true, telegram: false }
global.public = true
global.wajibDaftar = false            // Haimiya nahi mewajibkan list
global.hanyaTerdaftar = false
global.replyCardOn = false            // tampilan balasan diurus lapisan UI Haimiya
global.dbEngine = 'json'
global.audioMenu = ''
global.sewamode = false
global.grupbot = false
global.botMode = 'all'
global.thumb = undefined
global.kthumb = new Proxy({}, { get: (t, k) => (k in t ? t[k] : __G.thumbnail || '') })
Object.defineProperty(global, 'owners', {
  configurable: true,
  get() {
    try {
      const a = [__G.ownernumber, ...[].concat(__G.owner || [])]
      const o = globalThis.__hmOwners ? globalThis.__hmOwners() : []
      return [...new Set([...a, ...o].map((x) => String(x || '').replace(/\D/g, '')).filter(Boolean))]
    } catch { return [] }
  }, set() {}
})
// mess banaya gaya superset agar nahi mematahkan feature Haimiya lain
global.mess = Object.assign({ wait: 'Thora intezar karein ya...', sewa: 'Fitur ini khusus grup sewa.', vip: 'Fitur ini khusus VIP.', botAdmin: 'Jadikan bot admin dulu.', mainOwner: 'Khusus owner utama.' }, __G.mess || {}, global.mess)
global.kdigitalocean = __G.digitalocean || global.kdigitalocean
if (__G.pterodactyl && typeof __G.pterodactyl === 'object') { try { global.kpanel = Object.assign({}, global.kpanel, __G.pterodactyl) } catch {} }
global.APIs = Object.assign({}, global.APIs || {}, __G.APIs || {})
global.APIKeys = Object.assign({}, global.APIKeys || {}, __G.APIKeys || {})
global.termai = { url: 'https://api.termai.cc', key: process.env.TERMAI_KEY || '' }
global.autoai = { name: global.namebot, aliases: [], persona: '', voice: 'cute voice' }
global.stickerPack = { packname: __pick(__G.packname, global.namebot), author: __pick(__G.author, global.namebot) }

// ── pembayaran: data milik developer purana DIKOSONGKAN. Isi lewat settings Haimiya sendiri. ──
global.qrisStatic = __pick(__G.qrisStatic, '')
global.merchantGw = { url: '', token: '', storeName: global.namebot, ttlMin: 10, graceMin: 45, pollSec: 8, idlePollSec: 30, notifyIncoming: true, donateMax: 10000000, donateChannel: '' }
global.sociabuzz = { username: '' }
global.storeProducts = {}
global.telegram = Object.assign({}, global.telegram, { token: '', owners: [] })
global.belipanel = { url: 'https://zanspiwptero.shoppanel.my.id', apiKey: process.env.BELIPANEL_API_KEY || '', panelUrl: '' }

// kembalikan global milik bot bunyadi (config runtime ye nahi boleh menimpa settings Haimiya)
const __own = new Set(['owners','mess','APIs','APIKeys','kthumb'])
for (const k of Object.keys(__orig)) {
  if (__own.has(k)) continue
  try { global[k] = __orig[k] } catch {}
}
if (__orig.mess && typeof __orig.mess === 'object') global.mess = Object.assign({}, global.mess, __orig.mess)
if (__orig.APIs && typeof __orig.APIs === 'object') global.APIs = Object.assign({}, global.APIs, __orig.APIs)
if (__orig.APIKeys && typeof __orig.APIKeys === 'object') global.APIKeys = Object.assign({}, global.APIKeys, __orig.APIKeys)
global.kPrefixes = () => [String(globalThis.prefix || '.')]

import { fileURLToPath as __fu } from 'url'
global.kRichDir = __fu(new URL('./plugins/rich/', import.meta.url))
