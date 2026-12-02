// cr: Abdul MD
// tools/imgtopdf — satu file: metadata + kode feature (gabungan se engine1/plugins/tools/imgtopdf.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "imgtopdf",
  "command": [
    "imgtopdf",
    "imagepdf",
    "jpgpdf",
    "pngpdf",
    "webppdf",
    "mediapdf"
  ],
  "category": "tools",
  "desc": "Mengubah berbagai format Image menjadi PDF",
  "usage": ".imgtopdf dengan reply gambar",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/imgtopdf", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/imgtopdf.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
   * ✧ Name    : imgtopdf
   * ✧ Category: tools
   * ✧ Deskripsi: Mengubah gambar biasa atau album menjadi PDF
   */
  
  const pluginConfig = {
      name: 'imgtopdf',
      alias: [
          'topdf',
          'imagepdf',
          'jpgpdf',
          'pngpdf',
          'webppdf',
          'mediapdf'
      ],
      category: 'tools',
      description: 'Mengubah berbagai format tasveer menjadi PDF',
      usage: '.imgtopdf ke sath reply tasveer',
      example: '.imgtopdf',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      isEnabled: true
  };
  
  const fs = require('fs');
  const path = require('path');
  const os = require('os');
  
  const {
      unwrapAssociatedChild,
      findAlbumChildren
  } = require("../../lib/ext/src/lib/albumCache.js");
  
  const {
      downloadContentFromMessage
  } = require("../../lib/baileys-compat.js");
  
  let PDFDocument = null;
  let sharp = null;
  
  /* ============================================================
   * MODULE
   * ========================================================== */
  
  try {
      const pdfLib = require('pdf-lib');
  
      PDFDocument = pdfLib.PDFDocument;
  
  } catch (error) {
  
      console.error(
          '[IMGTOPDF] pdf-lib nahi mila:',
          error.message
      );
  }
  
  try {
  
      sharp = require('sharp');
  
  } catch (error) {
  
      console.error(
          '[IMGTOPDF] sharp nahi mila:',
          error.message
      );
  }
  
  /* ============================================================
   * CONFIG
   * ========================================================== */
  
  const TEMP_DIR = path.join(
      os.tmpdir(),
      'kenzie-imgtopdf'
  );
  
  const MAX_SIZE =
      50 * 1024 * 1024;
  
  /* ============================================================
   * TEMP
   * ========================================================== */
  
  function ensureTempDir() {
  
      if (!fs.existsSync(TEMP_DIR)) {
  
          fs.mkdirSync(
              TEMP_DIR,
              {
                  recursive: true
              }
          );
      }
  }
  
  /* ============================================================
   * FILE NAME
   * ========================================================== */
  
  function generateFileName() {
  
      const now = new Date();
  
      const tanggal =
          now.getFullYear() +
          String(now.getMonth() + 1)
              .padStart(2, '0') +
          String(now.getDate())
              .padStart(2, '0');
  
      const waktu =
          String(now.getHours())
              .padStart(2, '0') +
          String(now.getMinutes())
              .padStart(2, '0') +
          String(now.getSeconds())
              .padStart(2, '0');
  
      const random =
          Math.random()
              .toString(36)
              .substring(2, 8);
  
      return `IMG_${tanggal}_${waktu}_${random}`;
  }
  
  /* ============================================================
   * MEDIA
   * ========================================================== */
  
  function getMediaFromMessage(m) {
  
      if (
          m.quoted &&
          m.quoted.isMedia
      ) {
  
          return {
              source: m.quoted,
              type: m.quoted.type,
              mimetype:
                  m.quoted.message?.mimetype || ''
          };
      }
  
      if (m.isMedia) {
  
          return {
              source: m,
              type: m.type,
              mimetype: m.mimetype || ''
          };
      }
  
      return null;
  }
  
  /* ============================================================
   * SUPPORTED IMAGE
   * ========================================================== */
  
  function isSupportedImage(media) {
  
      if (!media) return false;
  
      const type =
          media.type || '';
  
      const mimetype =
          String(
              media.mimetype || ''
          ).toLowerCase();
  
      if (
          type === 'imageMessage'
      ) {
          return true;
      }
  
      const supportedMime = [
  
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/webp',
          'image/gif',
          'image/bmp',
          'image/tiff',
          'image/x-tiff',
          'image/avif',
          'image/heic',
          'image/heif'
  
      ];
  
      return supportedMime.some(
          mime =>
              mimetype.startsWith(mime)
      );
  }
  
  /* ============================================================
   * DOWNLOAD NORMAL MEDIA
   * ========================================================== */
  
  async function downloadMedia(media) {
  
      if (
          !media ||
          !media.source
      ) {
  
          throw new Error(
              'Media nahi mila.'
          );
      }
  
      const source =
          media.source;
  
      if (
          typeof source.download ===
          'function'
      ) {
  
          const result =
              await source.download();
  
          if (!result) {
  
              throw new Error(
                  'Tasveer nakaam didownload.'
              );
          }
  
          if (
              Buffer.isBuffer(result)
          ) {
  
              return result;
          }
  
          if (
              result instanceof Uint8Array
          ) {
  
              return Buffer.from(
                  result
              );
          }
      }
  
      if (
          typeof source.downloadMedia ===
          'function'
      ) {
  
          const result =
              await source.downloadMedia();
  
          if (
              Buffer.isBuffer(result)
          ) {
  
              return result;
          }
  
          if (
              result instanceof Uint8Array
          ) {
  
              return Buffer.from(
                  result
              );
          }
      }
  
      throw new Error(
          'SC nahi menyediakan fungsi download media.'
      );
  }
  
  /* ============================================================
   * DOWNLOAD ALBUM IMAGE
   * ========================================================== */
  
  async function downloadAlbumMedia(
      mediaMessage
  ) {
  
      const unwrapped =
          unwrapAssociatedChild(
              mediaMessage
          );
  
      const imageMessage =
          unwrapped
              ?.message
              ?.imageMessage;
  
      if (!imageMessage) {
  
          return null;
      }
  
      const hydrated = {
          ...imageMessage
      };
  
      const fields = [
          'mediaKey',
          'fileEncSha256',
          'fileSha256'
      ];
  
      for (
          const field of fields
      ) {
  
          if (
              typeof hydrated[field] ===
              'string'
          ) {
  
              hydrated[field] =
                  Buffer.from(
                      hydrated[field],
                      'base64'
                  );
          }
      }
  
      const stream =
          await downloadContentFromMessage(
              hydrated,
              'image'
          );
  
      const chunks = [];
  
      for await (
          const chunk of stream
      ) {
  
          chunks.push(chunk);
      }
  
      return Buffer.concat(
          chunks
      );
  }
  
  /* ============================================================
   * CONVERT TO PNG
   * ========================================================== */
  
  async function convertToPng(
      buffer
  ) {
  
      if (!sharp) {
  
          throw new Error(
              'Module sharp nahi tersedia.'
          );
      }
  
      return await sharp(
          buffer,
          {
              animated: false
          }
      )
          .rotate()
          .png({
              compressionLevel: 9
          })
          .toBuffer();
  }
  
  /* ============================================================
   * CREATE MULTI PAGE PDF
   * ========================================================== */
  
  async function createPdf(
      imageBuffers,
      outputPath
  ) {
  
      if (!PDFDocument) {
  
          throw new Error(
              'pdf-lib abhi nahi terinstall.'
          );
      }
  
      if (!sharp) {
  
          throw new Error(
              'sharp abhi nahi tersedia.'
          );
      }
  
      if (
          !Array.isArray(imageBuffers) ||
          !imageBuffers.length
      ) {
  
          throw new Error(
              'Nahi maujood hai tasveer ke liye banaya gaya menjadi PDF.'
          );
      }
  
      const pdf =
          await PDFDocument.create();
  
      const A4_WIDTH =
          595.28;
  
      const A4_HEIGHT =
          841.89;
  
      const MARGIN =
          20;
  
      const maxWidth =
          A4_WIDTH -
          (MARGIN * 2);
  
      const maxHeight =
          A4_HEIGHT -
          (MARGIN * 2);
  
      for (
          const imageBuffer
          of imageBuffers
      ) {
  
          const pngBuffer =
              await convertToPng(
                  imageBuffer
              );
  
          const metadata =
              await sharp(
                  pngBuffer
              ).metadata();
  
          const imageWidth =
              metadata.width || 1;
  
          const imageHeight =
              metadata.height || 1;
  
          const image =
              await pdf.embedPng(
                  pngBuffer
              );
  
          const scale =
              Math.min(
                  maxWidth / imageWidth,
                  maxHeight / imageHeight
              );
  
          const width =
              imageWidth * scale;
  
          const height =
              imageHeight * scale;
  
          const page =
              pdf.addPage([
                  A4_WIDTH,
                  A4_HEIGHT
              ]);
  
          const x =
              (A4_WIDTH - width) / 2;
  
          const y =
              (A4_HEIGHT - height) / 2;
  
          page.drawImage(
              image,
              {
                  x,
                  y,
                  width,
                  height
              }
          );
      }
  
      const pdfBytes =
          await pdf.save();
  
      fs.writeFileSync(
          outputPath,
          pdfBytes
      );
  
      return outputPath;
  }
  
  /* ============================================================
   * HELP
   * ========================================================== */
  
  function sendHelp(m) {
  
      return m.reply(
  `🎤✨ *Abdul MD → IMAGE TO PDF* ✨🎤
  
  Haiii~ chahte hain main tabdeel karein tasveer menjadi PDF? 💕
  
  ━━━━━━━━━━━━━━━━━━━━
  
  📌 *CARA Istemal karein*
  
  Reply sebuah tasveer lalu ketik:
  
  *.imgtopdf*
  
  Ya reply ghalat satu foto se album:
  
  *.imgtopdf*
  
  ━━━━━━━━━━━━━━━━━━━━
  
  📸 *Tasveer BIASA*
  
  1 tasveer
  ↓
  1 halaman PDF
  
  📚 *ALBUM*
  
  Sab foto album
  ↓
  1 file PDF
  ↓
  1 foto = 1 halaman
  
  ━━━━━━━━━━━━━━━━━━━━
  
  📂 *FORMAT*
  
  ✅ JPG
  ✅ JPEG
  ✅ PNG
  ✅ WEBP
  ✅ GIF
  ✅ BMP
  ✅ TIFF
  ✅ AVIF
  ✅ HEIC / HEIF*
  
  ━━━━━━━━━━━━━━━━━━━━
  
  📄 *OUTPUT*
  
  • PDF
  • Ukuran A4
  • Tasveer automatic disesuaikan
  • Nahi terpotong
  • Posisi di tengah
  
  ━━━━━━━━━━━━━━━━━━━━
  
  💖 *ALIAS*
  
  • .imgtopdf
  • .topdf
  • .imagepdf
  • .jpgpdf
  • .pngpdf
  • .webppdf
  • .mediapdf
  
  ━━━━━━━━━━━━━━━━━━━━
  
  🎀 Reply fotonya dulu yaa~
  
  *Abdul MD siap membantu~!* ✨
  
  \* HEIC/HEIF tergantung dukungan Sharp.`
      );
  }
  
  /* ============================================================
   * HANDLER
   * ========================================================== */
  
  async function handler(
      m,
      { sock }
  ) {
  
      let pdfPath = null;
  
      try {
  
          /* ====================================================
           * CHECK MODULE
           * ================================================== */
  
          if (!PDFDocument) {
  
              return m.reply(
  `💫 *EHH?! PDF-LIB Abhi nahi Maujood hai~* 😭
  
  Main abhi nahi sakta hai bana raha PDF
  kyunke module *pdf-lib* abhi nahi terpasang.
  
  📦 Jalankan:
  
  npm install pdf-lib
  
  Baad wo restart bot yaa~ ✨
  
  🎤 *Abdul MD siap membantu dobara!* 💕`
              );
          }
  
          if (!sharp) {
  
              return m.reply(
  `💫 *Aduhh~ Sharp abhi nahi tersedia!* 🥺
  
  Main membutuhkan Sharp ke liye membaca
  aur mengolah tasveer.
  
  🔧 Koshish karein check karein instalasi Sharp
  di SC aap yaa~
  
  ✨ Baad khatam, panggil main dobara!`
              );
          }
  
          /* ====================================================
           * HARUS REPLY
           * ================================================== */
  
          if (!m.quoted) {
  
              return sendHelp(m);
          }
  
          /* ====================================================
           * REACTION
           * ================================================== */
  
          await sock.sendMessage(
              m.chat,
              {
                  react: {
                      text: '⏳',
                      key: m.key
                  }
              }
          ).catch(() => {});
  
          /* ====================================================
           * IDENTITAS QUOTED
           * ================================================== */
  
          const quoted =
              m.quoted;
  
          const chatId =
              quoted.key?.remoteJid ||
              m.chat;
  
          const parentId =
              quoted.id;
  
          const parentSender =
              quoted.key?.fromMe
                  ? 'me'
                  : (
                      quoted.key?.participant ||
                      quoted.sender ||
                      null
                  );
  
          console.log(
              '[imgtopdf] DEBUG album:',
              {
                  chatId,
                  parentId,
                  parentSender
              }
          );
  
          /* ====================================================
           * CARI ALBUM
           * ================================================== */
  
          const albumChildren =
              findAlbumChildren(
                  chatId,
                  parentId,
                  parentSender
              );
  
          let imageBuffers = [];
  
          /* ====================================================
           * ALBUM
           * ================================================== */
  
          if (
              albumChildren.length
          ) {
  
              await m.reply(
  `🎤 *YATTAAA~! ALBUM KETEMU!* ✨
  
  Main menemukan *${albumChildren.length} foto*
  di album ye! 📸💕
  
  Thora intezar karein yaa~
  Main ho raha menggabungkannya
  menjadi satu PDF~ 📄✨`
              );
  
              for (
                  const child
                  of albumChildren
              ) {
  
                  try {
  
                      const unwrapped =
                          unwrapAssociatedChild(
                              child
                          );
  
                      const imageMessage =
                          unwrapped
                              ?.message
                              ?.imageMessage;
  
                      if (!imageMessage) {
  
                          continue;
                      }
  
                      const buffer =
                          await downloadAlbumMedia(
                              unwrapped
                          );
  
                      if (
                          !buffer ||
                          !Buffer.isBuffer(buffer) ||
                          !buffer.length
                      ) {
  
                          continue;
                      }
  
                      if (
                          buffer.length >
                          MAX_SIZE
                      ) {
  
                          console.log(
                              '[imgtopdf] Skip tasveer > 50 MB'
                          );
  
                          continue;
                      }
  
                      imageBuffers.push(
                          buffer
                      );
  
                  } catch (error) {
  
                      console.error(
                          '[imgtopdf] Nakaam proses album item:',
                          error.message
                      );
                  }
              }
  
          } else {
  
              /* =================================================
               * GAMBAR BIASA
               * =============================================== */
  
              const media =
                  getMediaFromMessage(
                      m
                  );
  
              if (!media) {
  
                  return m.reply(
  `🥺 *EHHH~? FOTONYA NGGAK TERBACA!*
  
  Main abhi nahi menemukan tasveer
  jo aap reply.
  
  Koshish karein begini yaa:
  
  1️⃣ Reply fotonya 📸
  2️⃣ Ketik *.imgtopdf*
  
  Agar wo album, reply ghalat satu
  fotonya yaa~ 💕`
                  );
              }
  
              if (
                  !isSupportedImage(
                      media
                  )
              ) {
  
                  return m.reply(
  `💫 *Hmm~ wo nahi hai tasveer jo sakta hai main proses.*
  
  Main sirf sakta hai mengubah tasveer
  menjadi PDF yaa~ 📄
  
  📸 *Format jo didukung:*
  
  • JPG / JPEG
  • PNG
  • WEBP
  • GIF
  • BMP
  • TIFF
  • AVIF
  • HEIC / HEIF*
  
  Koshish karein reply gambarnya dobara yaa~ 💕`
                  );
              }
  
              const buffer =
                  await downloadMedia(
                      media
                  );
  
              if (
                  !buffer ||
                  !Buffer.isBuffer(buffer) ||
                  !buffer.length
              ) {
  
                  throw new Error(
                      'Buffer tasveer khali.'
                  );
              }
  
              if (
                  buffer.length >
                  MAX_SIZE
              ) {
  
                  throw new Error(
                      'Ukuran tasveer terlalu besar. Maksimal 50 MB.'
                  );
              }
  
              imageBuffers.push(
                  buffer
              );
          }
  
          /* ====================================================
           * VALIDASI
           * ================================================== */
  
          if (
              !imageBuffers.length
          ) {
  
              throw new Error(
                  'Nahi maujood hai tasveer jo kamyab diproses.'
              );
          }
  
          /* ====================================================
           * PROGRESS
           * ================================================== */
  
          await m.reply(
  `🎀 *SEDIKIT Dobara~!* ✨
  
  Main ho raha menyusun:
  
  📸 *${imageBuffers.length} tasveer*
  📄 *${imageBuffers.length} halaman*
  
  Thora intezar karein yaa~ 💕
  Main chahte hain bikin hasilnya rapi~ 🎤✨`
          );
  
          /* ====================================================
           * TEMP
           * ================================================== */
  
          ensureTempDir();
  
          const fileName =
              generateFileName();
  
          pdfPath =
              path.join(
                  TEMP_DIR,
                  `${fileName}.pdf`
              );
  
          /* ====================================================
           * CREATE PDF
           * ================================================== */
  
          await createPdf(
              imageBuffers,
              pdfPath
          );
  
          if (
              !fs.existsSync(
                  pdfPath
              )
          ) {
  
              throw new Error(
                  'File PDF nahi kamyab banaya gaya.'
              );
          }
  
          const pdfBuffer =
              fs.readFileSync(
                  pdfPath
              );
  
          if (
              !pdfBuffer.length
          ) {
  
              throw new Error(
                  'File PDF khali.'
              );
          }
  
          /* ====================================================
           * SEND PDF
           * ================================================== */
  
          await sock.sendMessage(
              m.chat,
              {
                  document: pdfBuffer,
                  mimetype:
                      'application/pdf',
                  fileName:
                      `${fileName}.pdf`,
                  caption:
  `🎤✨ *YATTAAA~! PDF Khatam!* ✨🎤
  
  ━━━━━━━━━━━━━━━━━━━━
  
  📸 *Jumlah tasveer*
  ${imageBuffers.length} tasveer
  
  📄 *Jumlah halaman*
  ${imageBuffers.length} halaman
  
  📐 *Ukuran halaman*
  A4
  
  📦 *Ukuran file*
  ${(
      pdfBuffer.length / 1024
  ).toFixed(2)} KB
  
  📝 *Naam file*
  ${fileName}.pdf
  
  ━━━━━━━━━━━━━━━━━━━━
  
  💖 Sab fotonya ho chuka main rapikan
  aur daalein ke mein PDF~
  
  Mat lupa disimpan yaa! ✨
  
  🎀 *Abdul MD siap membantu dobara~!*`
              },
              {
                  quoted: m
              }
          );
  
          /* ====================================================
           * SUCCESS REACTION
           * ================================================== */
  
          await sock.sendMessage(
              m.chat,
              {
                  react: {
                      text: '💖',
                      key: m.key
                  }
              }
          ).catch(() => {});
  
      } catch (error) {
  
          /* ====================================================
           * ERROR
           * ================================================== */
  
          console.error(
              '[IMGTOPDF ERROR]',
              error
          );
  
          await sock.sendMessage(
              m.chat,
              {
                  react: {
                      text: '🥺',
                      key: m.key
                  }
              }
          ).catch(() => {});
  
          return m.reply(
  `🥺 *ADUHH~ Main Nakaam Bana raha PDF...*
  
  ━━━━━━━━━━━━━━━━━━━━
  
  ⚠️ *Alasan:*
  
  ${error.message ||
      'Terjadi kesalahan yang tidak diketahui.'}
  
  ━━━━━━━━━━━━━━━━━━━━
  
  💡 *Koshish karein dobara yaa:*
  
  📸 Reply tasveer ya album
  ⌨️ Ketik *.imgtopdf*
  
  Agar abhi bhi nakaam, bhejein error
  Terminal-nya ke main.
  
  Hum talash karein masalahnya bareng-bareng! 💕
  
  🎤 *Abdul MD nahi akan menyerah~!* ✨`
          );
  
      } finally {
  
          /* ====================================================
           * CLEANUP
           * ================================================== */
  
          try {
  
              if (
                  pdfPath &&
                  fs.existsSync(
                      pdfPath
                  )
              ) {
  
                  fs.unlinkSync(
                      pdfPath
                  );
              }
  
          } catch (error) {
  
              console.error(
                  '[IMGTOPDF CLEANUP]',
                  error.message
              );
          }
      }
  }
  
  /* ============================================================
   * EXPORT
   * ========================================================== */
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
