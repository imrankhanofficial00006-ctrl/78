// Muat .env automatic, Baghair zaroorat hai install package izafi (nahi butuh npm install dotenv)
try {
  const __fs = require('fs');
  const __path = require('path');
  const __envPath = __path.join(__dirname, '.env');
  if (__fs.existsSync(__envPath)) {
    __fs.readFileSync(__envPath, 'utf8').split(/\r?\n/).forEach((line) => {
      const t = line.trim();
      if (!t || t.startsWith('#')) return;
      const i = t.indexOf('=');
      if (i === -1) return;
      const k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (!(k in process.env)) process.env[k] = v;
    });
  }
} catch (e) {}

// cr: Abdul MD
/*
 ┌──────────────────────────────────────────────────────────────────┐
 │  SETTINGS — satu-satunya file pengaturan bot (gaya global.*)     │
 │  Ubah → simpan → restart bot.                                    │
 │  ⚠️  Jangan kirim/screenshot file ini: berisi kunci rahasia.      │
 └──────────────────────────────────────────────────────────────────┘

  DAFTAR ISI
   1. Identitas & stiker
   2. Menu & tampilan (thumbnail, animasi, audio)
   3. Mode rich / tampilan kartu
   4. Kontak & saluran
   5. Grup
   6. Downloader
   7. API key (semua kunci di satu tempat)
   8. Alamat dasar API
   9. Fitur tambahan (GitHub, Telegram, API utama plugins.zip)
  10. Payment gateway (AutoOrder QRIS)
  11. Panel Pterodactyl, VPS, SMM
  12. AI
  13. Lain-lain & pesan bot
*/


// ════════════════════════════════════════════════════════════════
//  1. IDENTITAS & STIKER
// ════════════════════════════════════════════════════════════════
global.botname       = 'Abdul MD'      // naam bot
global.ownername     = 'Abdul MD'      // naam owner
global.ownernumber   = '923114257759'          // number owner bunyadi (baghair + / spasi) → tampil di .owner, istemal hota hai .report, dll
global.owner         = []                     // owner Izafi, mis. ['62812xxxxxxx'] (ya istemal karein .addowner / .claimowner)
global.prefix        = '.'
global.lang = 'ur'                   // bahasa balasan bot: 'en' = English (automatic tarjuma karein) | 'id' = Indonesia asli
global.sessionName   = 'session'              // naam folder sesi login (mat tabdeel kiya gaya agar bot ho chuka login)
global.pairingNumber = ''                     // number WA bot ke liye pairing code, mis. '628123456789' (khali = ditanya di console, sirf agar abhi nahi login)
global.packname      = 'Abdul MD'      // naam pack stiker
global.author        = 'Abdul MD'      // author stiker
global.stickerPack   = { packname: 'Abdul MD', author: 'Abdul' }   // istemal hota hai feature stiker izafi
global.footer        = 'By Abdul MD'
global.credit        = 'Abdul MD'        // kredit pembuat script (tampil di menu)


// ════════════════════════════════════════════════════════════════
//  2. MENU & TAMPILAN
// ════════════════════════════════════════════════════════════════
// ---- Thumbnail ----
global.thumbnail    = './media/thumbnail.jpg'   // foto thumbnail bot: link https://... Ya path lokal './media/thumbnail.jpg' (khali = tasveer bawaan)
global.thumbnailGif = false                   // true = menu memakai GIF/video di bawah | false = sirf foto
global.thumbnailvid = ''                      // sumber GIF: link .mp4 Ya path lokal './media/thumbnail.mp4' (link mati → automatic foto)
global.fotoreply    = 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'   // foto reply palsu (khali = istemal karein global.thumbnail). Badlein lewat .tabdeel karein reply
global.music        = 'https://cdn.nekohime.site/file/j8n4a9q4.mp4'   // awaz note baad menu ('' = off)

// ---- Alur .menu / .allmenu ----
// "Load ho raha hai ." → "Load ho raha hai .." → "Load ho raha hai ..." → "Load ho raha hai Complete ✓" (paigham di-EDIT) → menu asli → audio.
global.menuLoading      = true                // true = animasi load ho raha hai pehle menu | false = langsung menu
global.menuLoadingDelay = 500                 // jeda tiap frame animasi (milidetik)
global.menuWithAudio    = true                // true = bhejein audio tepat di bawah menu | false = menu saja
global.menuAudio        = './media/menu.mp3'  // path lokal Ya link https://... (file lokal nahi maujood hai → istemal karein global.music)
global.menuAudioPtt     = false               // true = audio sebagai awaz note | false = audio biasa
global.menuCommands     = ['menu', 'help', 'allmenu']   // command jo memakai alur ye
global.menuFlowMainOnly = true                // true = sirf .menu/.allmenu polos (chunein category lewat tombol nahi mengulang animasi & audio)
global.menuPromo        = '✦ Abdul MD • Roman Urdu Edition • .ref se Free Premium & 2-Din WhatsApp Connect paayein!'   // text paling bawah di sab menu ('' = mati)


// ════════════════════════════════════════════════════════════════
//  3. MODE RICH / TAMPILAN KARTU
// ════════════════════════════════════════════════════════════════
global.richMode       = true                  // paigham bertombol/carousel | false = text biasa
global.richHints      = true                  // petunjuk "reply karein paigham ye ke sath number" di kartu bertombol
global.richNative     = true                  // true = rich HTML ASLI (bawaan) | false = band karein paksa (balasan jadi text)
global.richAutoRender = true                  // true = kartu rich langsung tampil baghair tombol "Download karein" | false = perilaku purana

global.uiMode   = 'text'                      // 'rich' = kartu RICH HTML | 'text' = text biasa. Badlein lewat chat: .uimode rich / .uimode text
global.uiTheme  = 'koboy'                   // tema kartu rich: koboy (bawaan) | obsidian | angker | neraka | iblis | aurora | sunset | ocean | emerald | sakura | gold | ruby | mono. Badlein lewat chat: .tema rich <naam>
global.uiCopy   = 'auto'                      // tombol Salin di mode rich: 'auto' (nateeja berisi data) | 'all' (sab balasan) | 'off'
global.uiPlain  = []                          // command jo tetap text biasa, mis. ['ai', 'hash']
global.uiRestyle = true                      // true = bingkai ╭─「 」┃ bawaan engine lain tabdeel kiya gaya jadi gaya Haimiya (unwan tebal + butir) | false = apa adanya
global.uiBotJid = '867051314767696@bot'       // JID bot ke liye paigham rich (sama seperti di ytPlayer)
global.uiMenuBanner = false                   // true = banner foto di atas kartu menu rich (tema koboy: assets/koboy-banner.jpg, tema lain: thumbnail)
global.uiBanner       = false                 // false = baghair foto banner di kartu (kartu zyada ringan, nahi kepotong waqt bheja gaya)
global.uiNavButtons = false                   // true = dikhayein tombol native "Tap Here!" di bawah kartu menu
global.uiTapLink    = false                   // true = tap command di kartu membuka chat bot ke sath command terisi (wa.me)


// ════════════════════════════════════════════════════════════════
//  4. KONTAK & SALURAN
// ════════════════════════════════════════════════════════════════
global.ig       = 'vnzgg85'
global.tele     = 'Abdul MD'
global.saluran  = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
global.wagc     = 'https://chat.whatsapp.com/FMD3px1d5iQ9cxY18SEkZs'
global.channel  = '120363424132521336@newsletter'   // JID channel ke liye label "Diteruskan" ('' = off)
global.channeln = 'Abdul MD'                 // naam channel ke liye label tsb

// ════════════════════════════════════════════════════════════════
//  5. Group
// ════════════════════════════════════════════════════════════════
global.antilink  = { maxWarn: 3 }             // baad N warning pelanggar nikala gaya (0 = sirf delete karein + warning)
global.warnLimit = 3                          // limit .warn / antibadword pehle nikala gaya (bot zaroori hai admin)


// ════════════════════════════════════════════════════════════════
//  6. DOWNLOADER
// ════════════════════════════════════════════════════════════════
global.downloader = {
  maxMB: 500,                                 // limit ukuran file
  maxImages: 10,                              // limit foto/slide per permintaan
  ytQuality: '720',                           // 360 / 480 / 720 / 1080
  cobalt: { url: '', apiKey: '' },            // opsional (instance cobalt milikmu)
  scriptmind: true,                           // YouTube lewat scriptmind.co
  ytultra: true,                              // YouTube lewat ytultra.com
  cobaltPool: true,                           // cobalt komunitas (instances.cobalt.best)
  scrapers: true,                             // TikTok (mobile API, snaptik) & Instagram (savefromins, instaloadr)
  ytdlp: {
    path: '',                                 // khali = automatic
    cookies: '',                              // path cookies.txt (ya bhejein lewat .ytcookies)
    proxy: '',                                // mis. 'http://user:pass@host:port' (ya .ytdlp proxy)
    autoInstall: true,
    maxMinutes: 30
  }
}


// ════════════════════════════════════════════════════════════════
//  7. API KEY  — sab key feature dikumpulkan di sini
//     Isi di antara tanda kutip → save karein → restart bot.
//     Khali = feature terkait membalas "butuh apikey" (bot nahi crash).
// ════════════════════════════════════════════════════════════════
// ---- AI & talash ----
global.geminikey   = 'AQ.Ab8RN6Ibl0uRvS5ijViprP258v5zwCMIklcGzLXiJPpQXUcIPQ'   // Google Gemini   → https://aistudio.google.com/apikey (gratis). Istemal hota hai: vision/nanobanana, .aiagent, AI tasveer
global.groqkey     = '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'   // Groq            → https://console.groq.com/keys (gratis). Istemal hota hai: .transkrip, .aiagent
global.aquakey     = 'SK-wmKywW4bb47ib9K8w37rhuw'                                  // Free-RestAPI    → https://free-restapi.biz.id . Istemal hota hai: .ai-models .kimi-vision .talkingphoto .age-detection .gpt2image
global.fishkey     = ''                       // Fish Audio      → https://fish.audio (menu API Keys). Istemal hota hai: awaz AI
global.youtubekey  = ''                       // YouTube Data v3 → https://console.cloud.google.com . Istemal hota hai: talash YouTube resmi

// ---- Downloader & media ----
global.loaderkey   = 'dfcb6d76f2f6a9894gjkege8a4ab232222'   // loader.to/savenow → https://loader.to . Istemal hota hai: .ytmp3 .ytmp4
global.topmediakey = 'dac23a9006fc4039ae6aac98ae7c7b46'     // TopMedia          → scraper media. Badlein agar owner layanan memberi key naya
global.anabotkey   = 'freeApikey'             // Anabot       → https://anabot.my.id (key publik 'freeApikey'). Istemal hota hai: .ringtone .izen, downloader cadangan
global.miftahkey   = 'miftah'                 // Miftahganzz  → https://api.miftahganzz.my.id (key publik). Istemal hota hai: downloader Twitter cadangan
global.cukikey     = 'cuki-x'                 // Cuki API     → https://api.cuki.biz.id (key publik 'cuki-x'). Istemal hota hai: .pin .pap .lahelu .susutaro .hotline dll

// ---- Maker, stiker & hiburan ----
global.lolkey      = '65663da894ff86ca7fdd8b3a'   // LoLHuman → https://api.lolhuman.xyz (Dashboard). Istemal hota hai: .superhero .stikerwa .kannabrat .ohno .meme2 .meme3 .pacarsertifikat .facedetector
global.neoxrkey    = 'wva249cmayitsulf0nqevf'     // Neoxr    → https://api.neoxr.eu (dashboard). Istemal hota hai ±90 feature: .attp2 .emojimix .getmusik .carimusik .pixiv .bingimage .jadwalbola dll
global.theresavkey = 'JpLZ3'                  // Theresav → https://api.theresav.biz.id . Istemal hota hai: .bratcewek2 .animebrat2 .animebrat3
global.fgsikey     = ''                       // FGSI     → https://fgsi.dpdns.org (format fgsiapi-xxxx). Istemal hota hai: .sora2 dll
global.fireflykey  = ''                       // Firefly  → https://firefly.maiku.my.id . Istemal hota hai: .pinvid .text2img .npmstalk .ytstalk
global.albykey     = ''                       // Alby     → https://albyoffc.my.id (format albymd-xxxx). Istemal hota hai: .suppbypass
global.xrinakey    = ''                       // Xrina    → https://apiii-xrina.vercel.app (minta ke owner API). Istemal hota hai: .rch (react channel)
global.btc         = ''                       // BetaBotz → https://api.betabotz.eu.org (format btz-xxxx). Istemal hota hai feature nateeja port jo memanggil api.betabotz
global.xyro        = ''                       // Xyroinee → https://api.xyroinee.xyz (menu Profile/Dashboard). Istemal hota hai feature nateeja port jo memanggil api.xyroinee
global.izzxdkey    = process.env.IZZXD_KEY || require('./lib/secret').decrypt('enc:v1:J_FOcfzZW70XrxuJ:SPfmwJnF5Qb2d0JErVEZaQ:IjoGdKvehKrf2ZqXqg')   // Izzxd (terenkripsi) → https://api.izzxd.my.id . Istemal hota hai: .votepoll. Badlein key: node scripts/encrypt-key.js <key>, ya set env IZZXD_KEY

// ---- Layanan lain ----
global.jasaotpkey  = ''                       // JasaOTP  → https://jasaotp.id (menu API). Istemal hota hai: .nokos versi JasaOTP
global.pitucodekey = ''            // PituCode → https://api.pitucode.com . Istemal hota hai: .ceknamadana (check karein naam e-wallet)

// ---- Kumpulan key (dibaca plugin lewat global.apiKeys.<naam>) ----
global.apiKeys = {
  // key sirf feature tertentu
  kyzz: 'kyzz87061175',                       // WAJIB ke liye: .brat(black/green/pink/gojo/v2/vermeil/vid*) .qc .ssweb .twitstalk
  azbry: '',                                  // .spotifydl (agar API-nya meminta key)
  siputzx: '',
  covenant: '',                               // .melolo (agar penyedia API meminta key)
  obscura: '',                                // api.obscuraworks.org → .nikparser
  vercel: 'vcp_5C0TwBFrxLSCVNhO7ZkgRfbcTYNsHjzNkWRQ4OHZTbCu1tBm9R1VZj3U', // token Vercel → .deploy (owner)
  shoppanel: 'sk_live_f2bf413384ed6a217da3ed7b870e19370182f0d632dccc00',   // reseller API panel → .produkpanel .belipanel .cekpay dst.
  vamx: 'vamx_live_b11467d947846ab9c3412d2059197ba6',                      // .nftoken .netflixtoken .nftv (key bawaan feature; badlein agar punya sendiri)
  rchv2: '',                                                              // .rchv2 (react channel v2, VamxAPI) -> nilai asli maujood hai di .env (RCHV2_API_KEY)
  // se list di atas
  lolhuman: global.lolkey,   betabotz: global.btc,        xyroinee: global.xyro,
  neoxr: global.neoxrkey,    cuki: global.cukikey,        anabot: global.anabotkey,   theresav: global.theresavkey,
  miftah: global.miftahkey,  fgsi: global.fgsikey,        alby: global.albykey,       xrina: global.xrinakey,
  firefly: global.fireflykey, aqua: global.aquakey,       gemini: global.geminikey,
  groq: global.groqkey,      jasaotp: global.jasaotpkey,  fishaudio: global.fishkey,  youtube: global.youtubekey,
  topmedia: global.topmediakey, loaderto: global.loaderkey, pitucode: global.pitucodekey
}


// ════════════════════════════════════════════════════════════════
//  8. ALAMAT DASAR API  (badlein agar alamat penyedia berubah)
// ════════════════════════════════════════════════════════════════
global.APIs = {
  kyzz: 'https://api.kyzzz.xyz',
  siputzx: 'https://api.siputzx.my.id',
  azbry: 'https://api.azbry.com',
  deline: 'https://api.deline.web.id',        // .bratcewek
  rchv2: ''                                   // .rchv2 -> nilai asli maujood hai di .env (RCHV2_URL)
}


// ════════════════════════════════════════════════════════════════
//  9. Feature Izafi
// ════════════════════════════════════════════════════════════════
// ---- API bunyadi feature se plugins.zip (±200 feature ai/downloader/maker/game/dll) ----
// Memakai satu penyedia REST API lewat global.web + global.apikey.vxapi.
// Key khali = feature terkait membalas error se server. Badlein global.web agar domain penyedia API aap beda.
global.web    = 'https://api.jerexd.my.id'
global.apikey = { vxapi: 'OZIlRr2fEizs5Y1S' }

// ---- GitHub & Telegram ----
global.ghTokens = ''                          // token GitHub (classic, scope: gist + repo) → .gist .upgh/.url/.cdn .tabdeel karein
global.userGh   = ''                          // username owner token (repo CDN cdn1..cdn5 banaya gaya automatic)
global.tgToken  = '9130034756:AAFLnSB5HFW_6aGCAYul70W9Ofb29ehnW4U'   // token bot Telegram (se @BotFather) → .sticketele


// ════════════════════════════════════════════════════════════════
// 10. PAYMENT GATEWAY (AutoOrder QRIS)
//     Docs: https://auto-order.alxzyy.my.id/docs — QRIS automatic (order toko, topup balance bot, premium)
// ════════════════════════════════════════════════════════════════
global.autoorder = { enabled: false, apiKey: '', premium: {} }

// ════════════════════════════════════════════════════════════════
// 10. REFERRAL SYSTEM & 2-DAY WHATSAPP CONNECT (ABDUL MD)
// ════════════════════════════════════════════════════════════════
global.referral = {
  enabled: true,
  premiumDaysPerRef: 2,      // Har 1 kamyab referral par 2 din ka Premium
  connectMaxDays: 2,         // WhatsApp Connect pass max 2 din (48 ghante)
  minRefsForConnect: 1,      // 2-din WhatsApp Connect ke liye 1 referral credit
  welcomeBonusHours: 6       // Naye user ko code lagane par 6 ghante ka Premium bonus
}


// ════════════════════════════════════════════════════════════════
// 11. PANEL PTERODACTYL, VPS, SMM
// ════════════════════════════════════════════════════════════════
// ---- Pterodactyl multi-server (v1–v5) ----
// Istemal hota hai: cadminv1..v5, listserverv1..v5, delserverv1..v5, serverinfov1..v5, listadminv1..v5, deladminv1..v5, gcseller, rolemanager
// Kosongkan domain/apikey server jo nahi istemal hota hai. ownerPanels/sellers = number (baghair +) jo boleh mengelola panel.
global.pterodactyl = {
  ownerPanels: [],
  sellers: [],
  server1: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server2: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server3: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server4: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server5: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 }
}

// ---- VPS DigitalOcean (.createvps .listvps .cekvps .delvps) ----
global.digitalocean = {
  token: '',                                  // API token DigitalOcean (khali = feature VPS off)
  region: 'sgp1',
  ownerPanels: [],
  sellers: []
}

// ---- SMM / suntik sosmed (.smmorder .smmservices .smmstatus) ----
global.alipshop = { baseUrl: '', apiKey: '' } // khali = feature SMM menampilkan warning abhi nahi diatur


// ════════════════════════════════════════════════════════════════
// 12. AI (.ai)
// ════════════════════════════════════════════════════════════════
global.ai = {
  provider: 'openai',                         // 'openai' (kompatibel OpenAI/OpenRouter/Groq) | 'anthropic' (Claude resmi)
  url: 'https://api.openai.com/v1/chat/completions',
  apiKey: '',                                 // ISI DI SINI. Khali = istemal karein layanan gratis (Pollinations)
  model: 'gpt-4o-mini',                       // ke liye anthropic mis. 'claude-sonnet-5-5'
  free: { url: 'https://gen.pollinations.ai/v1/chat/completions', model: 'openai' },
  system: 'Aap Abdul MD hain, ek dostana aur madadgar WhatsApp assistant. Mukhtasar aur saaf jawab dein. Hamesha Roman Urdu mein jawab dein.'
}


// ════════════════════════════════════════════════════════════════
// 13. LAIN-LAIN & Paigham BOT
// ════════════════════════════════════════════════════════════════
global.weather = { name: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 }

global.mess = {
  error: {
    fitur: "❌ Is *Command* mein koi *Error* aa gaya hai! Meherbani kar ke dobara try karein ya *Owner* ko report karein."
  },
  only: {
    group: "Hmph! 😤 Ye feature sirf group ke andar istemal ho sakta hai! Private chat mein nahi chalega!",
    owner: "Ye feature sirf Abdul MD ke owner ke liye hai.",
    admin: "Ruko zara! 😤 Ye feature sirf group admins ke liye hai. Aap is group ke admin nahi hain!",
    badmin: "Main kaise kaam karun jab aap ne mujhe Admin hi nahi banaya? 💢 Pehle mujhe group ka Admin banayein, phir madad karunga!"
  }
}
