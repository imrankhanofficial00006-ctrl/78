// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (sebelumnya di lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const fs = (__m => __m.default ?? __m)((await import('node:fs')))
  const path = (__m => __m.default ?? __m)((await import('node:path')))
  const os = (__m => __m.default ?? __m)((await import('node:os')))
  const crypto = (__m => __m.default ?? __m)((await import('node:crypto')))
  const { execFile } = (await import('node:child_process'))
  const { promisify } = (await import('node:util'))

  const execFileAsync = promisify(execFile);

  const formatBytes = (bytes, decimals = 2) => {
      if (!bytes || bytes === 0) return '0 Bytes';
      const k = 1024;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
      const sec = Math.floor(seconds || 0);
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      if (h > 0) return `${h} jam ${m} mnt ${s} dtk`;
      if (m > 0) return `${m} mnt ${s} dtk`;
      return `${s} detik`;
  };

  const handler = async (m, { sock, conn, args, text, usedPrefix, command, reply }) => {
      const client = sock || conn;
      const q = m.quoted ? m.quoted : m;
      const mime = (q.msg || q).mimetype || q.mtype || '';

      if (!/video|gif/.test(mime)) {
          return reply(
              `🎬 *VIDEO STABILIZER (NATURAL GIMBAL)*\n\n` +
              `Reply karein ya bhejein video/GIF ke sath caption:\n` +
              `• \`${usedPrefix + command}\`\n\n` +
              `⚙️ *Pilihan Mode:*\n` +
              `• \`${usedPrefix + command} low\` (Halus/ringan, pertahankan gerak alami)\n` +
              `• \`${usedPrefix + command} normal\` (Ho raha / default gimbal natural)\n` +
              `• \`${usedPrefix + command} high\` (Kuat, ke liye video lari/goyang kencang)\n` +
              `• \`${usedPrefix + command} tripod\` (Mode kamera diam / static view)\n` +
              `• \`${usedPrefix + command} <number>\` (Custom smoothing 3–30, misaal: \`${usedPrefix + command} 12\`)\n\n` +
              `_Menggunakan gaussian smoothing natural baghair distorsi agar video nahi aneh/mabuk._ 🌿`
          );
      }

      // Preset konfigurasi jo natural baghair distorsi warping / overzoom
      let presetName = 'Natural (Normal)';
      let shakiness = 5;
      let accuracy = 15;
      let smoothing = 10;
      let maxshift = 25;
      let maxangle = 0.03; // Batasi rotasi max ~1.7 derajat agar nahi miring aneh
      let zoom = 2; // Zoom minimal 2% ke liye menutup tepi baghair merusak komposisi
      let isTripod = false;

      const opt = (text || '').trim().toLowerCase();
      if (opt === 'low' || opt === 'rendah' || opt === 'ringan' || opt === 'soft') {
          presetName = 'Halus (Low)';
          shakiness = 4;
          smoothing = 6;
          maxshift = 15;
          maxangle = 0.02;
          zoom = 1;
      } else if (opt === 'high' || opt === 'tinggi' || opt === 'kuat' || opt === 'hard') {
          presetName = 'Kuat (High)';
          shakiness = 7;
          smoothing = 16;
          maxshift = 35;
          maxangle = 0.04;
          zoom = 4;
      } else if (opt === 'tripod' || opt === 'statis' || opt === 'diam') {
          presetName = 'Tripod (Virtual Fix)';
          isTripod = true;
          zoom = 3;
      } else if (/^\d+$/.test(opt)) {
          const num = parseInt(opt, 10);
          smoothing = Math.min(30, Math.max(3, num));
          presetName = `Custom (Smoothing ${smoothing})`;
          maxshift = Math.min(40, smoothing * 2.5);
          maxangle = 0.035;
          zoom = Math.min(6, Math.max(1, Math.round(smoothing / 4)));
      }

      reply(global.mess?.wait || '⏳ _Sedang mengunduh dan menstabilkan video secara natural... Mohon tunggu._ 🪄');

      const id = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const tmpDir = os.tmpdir();
      const tmpIn = path.join(tmpDir, `stab_in_${id}.mp4`);
      const trfFile = path.join(tmpDir, `stab_trf_${id}.trf`);
      const tmpOut = path.join(tmpDir, `stab_out_${id}.mp4`);

      try {
          let media;
          if (typeof q.download === 'function') {
              media = await q.download();
          } else if (typeof client?.downloadMediaMessage === 'function') {
              media = await client.downloadMediaMessage(q);
          }

          if (!media || !Buffer.isBuffer(media)) {
              return reply('❌ Nakaam mendownload media video. Pastikan video sakta hai diputar.');
          }

          // Limit ukuran 50 MB
          if (media.length > 50 * 1024 * 1024) {
              return reply('❌ Ukuran video terlalu besar! Maksimal ukuran hai 50 MB.');
          }

          await fs.promises.writeFile(tmpIn, media);

          // Check karein durasi video ke sath ffprobe
          let duration = 0;
          try {
              const probeRes = await execFileAsync('ffprobe', [
                  '-v', 'quiet',
                  '-print_format', 'json',
                  '-show_format',
                  '-show_streams',
                  tmpIn
              ]);
              const probeData = JSON.parse(probeRes.stdout || '{}');
              duration = parseFloat(
                  probeData.format?.duration ||
                  (probeData.streams || []).find(s => s.codec_type === 'video')?.duration ||
                  0
              );

              // Limit durasi maksimal 120 second (2 minute) demi beban CPU
              if (duration > 120) {
                  return reply(`❌ Durasi video terlalu panjang (${formatDuration(duration)})!\nMaksimal durasi jo diizinkan hai 120 second (2 minute).`);
              }
          } catch (e) {
              console.warn('[STABILIZE PROBE WARN]', e?.message || e);
          }

          // Pass 1: Analisis getaran frame (vidstabdetect)
          await execFileAsync('ffmpeg', [
              '-y',
              '-loglevel', 'error',
              '-i', tmpIn,
              '-vf', `vidstabdetect=stepsize=6:shakiness=${shakiness}:accuracy=${accuracy}:result=${trfFile}`,
              '-f', 'null',
              '-'
          ], { maxBuffer: 10 * 1024 * 1024 });

          if (!fs.existsSync(trfFile)) {
              throw new Error('Nakaam menganalisis guncangan video (Pass 1).');
          }

          // Pass 2: Stabilisasi ke sath interpolasi bilinear aur gaussian smoothing
          const transformFilter = isTripod
              ? `vidstabtransform=input=${trfFile}:tripod=1:crop=keep:optzoom=0:zoom=${zoom}:interpol=bilinear`
              : `vidstabtransform=input=${trfFile}:smoothing=${smoothing}:optalgo=gauss:maxshift=${maxshift}:maxangle=${maxangle}:crop=keep:optzoom=0:zoom=${zoom}:interpol=bilinear`;

          await execFileAsync('ffmpeg', [
              '-y',
              '-loglevel', 'error',
              '-i', tmpIn,
              '-vf', transformFilter,
              '-c:v', 'libx264',
              '-preset', 'fast',
              '-crf', '22',
              '-pix_fmt', 'yuv420p',
              '-c:a', 'aac',
              '-b:a', '128k',
              tmpOut
          ], { maxBuffer: 10 * 1024 * 1024 });

          if (!fs.existsSync(tmpOut) || fs.statSync(tmpOut).size === 0) {
              throw new Error('Nateeja video stabilisasi khali ya nahi terbentuk.');
          }

          const outBuffer = await fs.promises.readFile(tmpOut);
          const sizeBefore = formatBytes(media.length);
          const sizeAfter = formatBytes(outBuffer.length);
          const durText = duration > 0 ? ` (${duration.toFixed(1)}s)` : '';

          const caption = `🎬 *VIDEO STABILIZER Kamyab*\n\n` +
              `• ⚙️ *Mode:* \`${presetName}\`\n` +
              `• 🔄 *Smoothing:* \`${isTripod ? 'Tripod' : smoothing}\`\n` +
              `• 📐 *Zoom Pangkas:* \`${zoom}%\`\n` +
              `• ⏱️ *Durasi:* \`${formatDuration(duration)}${durText}\`\n` +
              `• 📦 *Ukuran:* \`${sizeBefore} ➔ ${sizeAfter}\`\n` +
              `• 🛠️ *Metode:* \`Natural Gaussian (No Distortion)\`\n\n` +
              `_Video zyada stabil aur bebas se efek goyang mabuk/zoom aneh!_ 🌿`;

          await client.sendMessage(
              m.chat,
              {
                  video: outBuffer,
                  mimetype: 'video/mp4',
                  caption
              },
              { quoted: m }
          );
      } catch (err) {
          console.error('[STABILIZE ERROR]', err);
          reply(`❌ Nakaam menstabilkan video: ${err?.message || err}`);
      } finally {
          const cleanup = async (filePath) => {
              if (filePath && fs.existsSync(filePath)) {
                  await fs.promises.unlink(filePath).catch(() => null);
              }
          };
          await cleanup(tmpIn);
          await cleanup(trfFile);
          await cleanup(tmpOut);
      }
  };

  handler.help = ['stabilize [mode]', 'stabilvid [mode]'];
  handler.tags = ['tools']
  handler.command = ['stabilize']
  handler.category = 'tools';
  handler.description = 'Stabilkan video goyang secara natural tanpa distorsi menggunakan FFmpeg libvidstab';
  handler.limit = true;
  handler.register = true;
  return handler
}

rbRegister("tools/stabilize", feature)

let handler = (m, ctx) => rbRun("tools/stabilize", m, ctx)

handler.command = ['stabilize']
handler.help = ["stabilize [mode]", "stabilvid [mode]"]
handler.tags = ['tools']

export default handler
