// cr: Abdul MD
// owner/srt — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/srt.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "srt",
  "command": [
    "srt",
    "shufflereplythumb",
    "shufflereply"
  ],
  "category": "owner",
  "desc": "Sistem Shuffle Reply Thumb (SRT) ke liye reply random image interaktif",
  "usage": ".srt on",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/srt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/srt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const crypto = __hmDef(require("crypto"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent, generateWAMessage, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  
  const pluginConfig = {
      name: 'srt',
      alias: ['shufflereplythumb', 'shufflereply'],
      category: 'owner',
      description: 'Sistem Shuffle Reply Thumb (SRT) ke liye reply random image interaktif',
      usage: '.srt on',
      example: '.srt on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  };
  
  if (!global.srtSession) {
      global.srtSession = {};
  }
  
  const SHUFFLE_DIR = path.join(process.cwd(), 'assets', 'image', 'shuffle');
  
  function countShuffleImages() {
      if (!fs.existsSync(SHUFFLE_DIR)) return 0;
      const files = fs.readdirSync(SHUFFLE_DIR);
      return files.filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')).length;
  }
  
  async function handler(m, { sock, args }) {
      try {
          const db = getDatabase();
          const action = args[0]?.toLowerCase();
  
          if (!action) {
              return m.reply(`🛠️ *SISTEM SHUFFLE REPLY THUMB (SRT)*\n\nKhush aamdeed di menu pengelolaan tasveer balasan automatic. Sistem ye memungkinkan bot ke liye membalas ke sath tasveer *thumbnail* jo diacak khud-ba-khud se koleksi jo aap save karein.\n\nBerikut hai list command jo tersedia:\n- *.srt on* : Mengaktifkan feature shuffle secara global.\n- *.srt off* : Menonaktifkan feature shuffle aur wapis ke settings awal.\n- *.srt c* : Membuka sesi tangkapan tasveer ke liye menambahkan koleksi naya ke mein database.\n- *.srt d* : Menutup sesi tangkapan tasveer.\n- *.srt list* : Menampilkan tamam koleksi tasveer jo telah tersimpan di mein database bot.\n- *.srt del* : Delete kar raha tasveer se database (Istemal karein *.srt list* terlebih dahulu ke liye memunculkan gambarnya, lalu *reply* ghalat satu tasveer tersebut ke sath command ye).`);
          }
  
          if (action === 'on') {
              db.setting('srtEnabled', true);
              await m.reply('✅ *FITUR SRT BERHASIL DIAKTIFKAN*\n\nFitur ini telah menyala secara global. Setiap balasan bot yang mendukung *thumbnail* sekarang akan menampilkan gambar secara acak dari dalam folder shuffle yang telah dikumpulkan.');
          } 
          else if (action === 'off') {
              db.setting('srtEnabled', false);
              await m.reply('❌ *FITUR SRT BERHASIL DINONAKTIFKAN*\n\nPenggunaan *thumbnail* acak telah dimatikan. Semua balasan bot akan kembali menggunakan gambar *default* bawaan sistem.');
          } 
          else if (action === 'c' || action === 'capture') {
              global.srtSession[m.chat] = { sender: m.sender, count: 0 };
              const totalImages = countShuffleImages();
              await m.reply(`📸 *SESI TANGKAPAN Tasveer DIMULAI*\n\nSilakan kirimkan tasveer satu per satu secara terus menerus ke mein obrolan ye. Bot akan membaca har tasveer tersebut aur langsung menyimpannya khud-ba-khud ke mein sistem *database shuffle*.\n\n- Total tasveer tersimpan waqt ye: *${totalImages}*\n- Agar sab tasveer ho chuka khatam dikirimkan, hentikan sesi ke sath command \`${m.prefix}srt d\`.`);
          } 
          else if (action === 'd' || action === 'done') {
              if (!global.srtSession[m.chat] || global.srtSession[m.chat].sender !== m.sender) {
                  return m.reply('❌ Aap ho raha nahi berada di mein sesi penangkapan tasveer on ke liye waqt ye.');
              }
              const count = global.srtSession[m.chat].count;
              delete global.srtSession[m.chat];
              const totalImages = countShuffleImages();
              await m.reply(`✅ *SESI TANGKAPAN Tasveer Khatam*\n\nSesi telah dihentikan aur tamam tasveer telah diproses.\n- Total tasveer naya jo shamil kiya gaya: *${count}*\n- Total keseluruhan tasveer di sistem: *${totalImages}*`);
          } 
          else if (action === 'list') {
              if (!fs.existsSync(SHUFFLE_DIR)) return m.reply('❌ Abhi nahi maujood hai satu pun tasveer jo tersimpan di mein direktori *shuffle*. Meherbani kar ke lakukan penangkapan tasveer terlebih dahulu.');
              const files = fs.readdirSync(SHUFFLE_DIR).filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg'));
              if (files.length === 0) return m.reply('❌ Direktori *shuffle* abhi bhi khali. Meherbani kar ke istemal karein command tangkapan tasveer ke liye shuru karein menambahkan.');
              
              await m.reply(`📂 *List Tasveer SHUFFLE*\n\nSistem menemukan *${files.length}* tasveer jo tersimpan. Process kiya ja raha hai aur merangkai album ke liye ditampilkan, meherbani kar ke thora intezar karein.`);
              
              try {
                  const opener = generateWAMessageFromContent(
                      m.chat,
                      {
                          messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                          albumMessage: {
                              expectedImageCount: files.length,
                              expectedVideoCount: 0,
                          },
                      },
                      {
                          userJid: jidNormalizedUser(sock.user.id),
                          quoted: m,
                          upload: sock.waUploadToServer,
                      }
                  );
  
                  await sock.relayMessage(opener.key.remoteJid, opener.message, {
                      messageId: opener.key.id,
                  });
  
                  for (let i = 0; i < files.length; i++) {
                      const imgPath = path.join(SHUFFLE_DIR, files[i]);
                      const imgBuffer = fs.readFileSync(imgPath);
  
                      const msg = await generateWAMessage(opener.key.remoteJid, { image: imgBuffer }, {
                          upload: sock.waUploadToServer,
                      });
  
                      msg.message.messageContextInfo = {
                          messageSecret: crypto.randomBytes(32),
                          messageAssociation: {
                              associationType: 1,
                              parentMessageKey: opener.key,
                          },
                      };
  
                      await sock.relayMessage(msg.key.remoteJid, msg.message, {
                          messageId: msg.key.id,
                      });
                  }
              } catch (albumErr) {
                  console.error('Album Error:', albumErr);
                  return m.reply('❌ Koi error aa gaya hai waqt bana raha album tasveer.');
              }
          } 
          else if (action === 'del' || action === 'delete') {
              const isImage = m.isImage || (m.quoted && m.quoted.isImage);
              if (!isImage) {
                  return m.reply('❌ *CARA MENGHAPUS GAMBAR:*\n\n1. Ketik `.srt list` untuk menampilkan seluruh koleksi gambar.\n2. Balas (*reply*) salah satu gambar yang muncul dari album tersebut dengan perintah `.srt del`.');
              }
              
              await m.react('🕕');
              let buffer;
              try {
                  if (m.quoted && m.quoted.isImage) {
                      buffer = await m.quoted.download();
                  } else if (m.isImage) {
                      buffer = await m.download();
                  }
              } catch (e) {
                  return m.reply('❌ Nakaam mendownload tasveer ke liye delete kiya gaya.');
              }
  
              if (buffer) {
                  const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
                  const filename = `srt_${hash}.jpg`;
                  const filepath = path.join(SHUFFLE_DIR, filename);
  
                  if (fs.existsSync(filepath)) {
                      fs.unlinkSync(filepath);
                      await m.reply(`✅ *Tasveer Kamyab Delete kiya gaya*\n\nGambar kamyab delete kiya gaya se database shuffle.`);
                  } else {
                      await m.reply('❌ *GAMBAR TIDAK DITEMUKAN*\n\nGambar ini tidak cocok dengan yang ada di dalam database shuffle (atau sudah dihapus sebelumnya).');
                  }
              }
              await m.react('✅');
          }
          else {
              await m.reply(`❌ Command lanjutan "${action}" nahi sakta hai dikenali oleh sistem.`);
          }
          
      } catch (error) {
          console.error('SRT List Error:', error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function srtAnswerHandler(m, sock) {
      if (!global.srtSession) return false;
      const session = global.srtSession[m.chat];
      if (!session || session.sender !== m.sender) return false;
  
      if (m.isCommand) return false;
  
      const isImage = m.isImage || (m.quoted && m.quoted.isImage);
      if (!isImage) return false;
  
      try {
          await m.react('🕕');
          let buffer;
          if (m.quoted && m.quoted.isImage) {
              buffer = await m.quoted.download();
          } else if (m.isImage) {
              buffer = await m.download();
          }
  
          if (buffer) {
              if (!fs.existsSync(SHUFFLE_DIR)) fs.mkdirSync(SHUFFLE_DIR, { recursive: true });
              
              const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
              const ext = '.jpg';
              const filename = `srt_${hash}${ext}`;
              const filepath = path.join(SHUFFLE_DIR, filename);
  
              if (fs.existsSync(filepath)) {
                  await m.reply('⚠️ Tasveer jo sama terdeteksi telah tersimpan di mein database.');
              } else {
                  fs.writeFileSync(filepath, buffer);
                  session.count++;
                  await m.reply(`✅ *Tasveer Kamyab DISIMPAN*\n\nGambar telah diamankan ke mein penyimpanan lokal bot.\n- Total tasveer shamil kiya gaya par sesi ye: *${session.count}*`);
              }
          }
          await m.react('✅');
          return true;
      } catch (e) {
          await m.react('❌');
          await m.reply('❌ Koi error aa gaya hai fatal waqt mencoba download kar raha aur menyimpan tasveer tersebut.');
          return true;
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "srtAnswerHandler", { enumerable: true, get: () => srtAnswerHandler });
  return __hmExports
})
