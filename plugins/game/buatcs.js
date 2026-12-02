// cr: Abdul MD
// game/buatcs — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "buatcs",
    "makecs",
    "createstory"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature buatcs",
  "usage": ".buatcs <nama|tanggal|profesi|kota>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/samp/buatcs", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/buatcs.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  async function generateStory(prompt) {
      try {
          const apiKey = global.apikey?.vxapi;
          const response = await fetch(`${global.web}/api/ai/chatai?apikey=${apiKey}&prompt=${encodeURIComponent(prompt)}`);
          const json = await response.json();
  
          if (json.status && json.result) {
              return typeof json.result === 'string' ? json.result : (json.result.text || json.result.message || JSON.stringify(json.result));
          }
          throw new Error(json.error || 'Gagal memproses dengan AI');
      } catch (error) {
          throw new Error(error.message || 'Gagal memproses AI');
      }
  }
  
  function generateFallbackStory(nama, tglLahir, profesi, kota, umur) {
      const namaPertama = nama.split(' ')[0];
      return `     Par tareekh ${tglLahir} lahirlah seorang anak bernama ${nama} di Kota ${kota}. ${namaPertama} terlahir se keluarga jo sederhana aur bhara hua ke sath kehangatan. Sejak kecil, ${namaPertama} ho chuka menunjukkan ketertarikan jo bohat mendalam terhadap dunia ${profesi.toLowerCase()}.
  
       Waqt menginjak usia remaja, ${namaPertama} shuru karein serius mempelajari segala seluk-beluk mengenai ${profesi.toLowerCase()}. ${namaPertama} belajar secara mandiri aur tekun serta nahi pernah ragu ke liye bertanya kepada shakhs-shakhs berpengalaman di sekitarnya. Berbagai rintangan jo dihadapi dijadikannya sebagai motivasi ke liye terus berkembang.
  
       Jab beranjak dewasa, ${namaPertama} memutuskan ke liye merantau aur menekuni profesi sebagai ${profesi} secara profesional. Pengalaman berharga di lapangan membuka wawasan ${namaPertama} tentang pentingnya integritas, kerja keras, aur dedikasi mein menghadapi kerasnya persaingan hidup.
  
       Kini di usia ${umur} saal, ${nama} telah tumbuh menjadi seorang ${profesi} jo terampil aur disegani di Kota ${kota}. ${namaPertama} dikenal luas sebagai sosok pekerja keras jo bertanggung jawab aur selalu siap menghadapi tantangan naya mein perjalanannya.`;
  }
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      try {
          if (!text) {
              return m.reply(
  `╭━━━ REQUEST CHARACTER STORY ━━━
  │
  │ 📌 *Format:*
  │ ${usedPrefix + command} Naam | Tareekh Lahir | Profesi | Kota
  │
  │ 📝 *Misaal:*
  │ ${usedPrefix + command} Vano Alex | 20 Januari 1990 | Smuggler | Los Santos
  │
  │ ⚠️ *Qawaneen:*
  │ • Minimal 4 paragraf, 3 kalimat/paragraf
  │ • 5 spasi di awal paragraf
  │ • Istemal karein bahasa Indonesia baku
  │ • SS tareekh stats zaroori hai sesuai
  │
  ╰━━━━━━━━━━━━━━━━`
              );
          }
  
          if (!text.includes("|")) {
              return m.reply(`❌ Format ghalat hai!\nGunakan: ${usedPrefix + command} Naam | Tareekh | Profesi | Kota`);
          }
  
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let [nama, tglLahir, profesi, kota] = text.split("|").map(v => v.trim());
  
          if (!nama || !tglLahir || !profesi || !kota) {
              return m.reply("❌ Sab data (Naam, Tareekh Lahir, Profesi, Kota) zaroori hai diisi!");
          }
  
          const bulanMap = {
              'januari': 0, 'februari': 1, 'maret': 2, 'april': 3, 'mei': 4,
              'juni': 5, 'juli': 6, 'agustus': 7, 'september': 8, 'oktober': 9,
              'november': 10, 'desember': 11
          };
  
          let dateParts = tglLahir.split(" ").map(v => v.trim().toLowerCase());
          let tglStr = dateParts[0];
          let blnStr = dateParts[1];
          let thnStr = dateParts[2];
          let bulan = bulanMap[blnStr];
          
          let umur = 25;
          if (bulan !== undefined && !isNaN(parseInt(tglStr)) && !isNaN(parseInt(thnStr))) {
              let tglObj = new Date(parseInt(thnStr), bulan, parseInt(tglStr));
              let today = new Date();
              umur = today.getFullYear() - tglObj.getFullYear();
              let monthDiff = today.getMonth() - tglObj.getMonth();
              if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < tglObj.getDate())) umur--;
          }
  
          if (umur < 17) {
              return m.reply(`❌ Umur minimal 17 saal. Umur karakter waqt ye: ${umur} saal.`);
          }
  
          await m.reply("📝 *Bana raha Character Story SAMP... Meherbani kar ke intezar karein.*");
  
          const prompt = `Buatkan character story ke liye karakter game GTA SAMP ke sath latar kota Los Santos.
  
  Data Karakter:
  Naam: ${nama}
  Tareekh Lahir: ${tglLahir}
  Umur: ${umur} saal
  Profesi: ${profesi}
  Kota: ${kota}
  
  Qawaneen PENULISAN (WAJIB DIIKUTI):
  1. Cerita terdiri se MINIMAL 4 PARAGRAF.
  2. Har paragraf MINIMAL 3 KALIMAT.
  3. Har paragraf diawali ke sath 5 SPASI (     ).
  4. Istemal karein bahasa Indonesia jo BAKU aur FORMAL.
  5. Mat istemal karein tanda "_" par naam karakter.
  6. Gaya penulisan: Naratif deskriptif, realistis biografi karakter GTA San Andreas.
  Shuru karein cerita langsung se paragraf pertama.`;
  
          let story = '';
          try {
              story = await generateStory(prompt);
          } catch (err) {
              story = generateFallbackStory(nama, tglLahir, profesi, kota, umur);
          }
  
          let formattedStory = (story || '').trim();
          const paragraphs = formattedStory.split(/\n\s*\n/).filter(p => p.trim().length > 0);
          
          let finalStory = '';
          for (const p of paragraphs) {
              const cleaned = p.replace(/^[\s]+/, '');
              finalStory += '     ' + cleaned + '\n\n';
          }
  
          if (finalStory.split(/\n\s*\n/).filter(p => p.trim().length > 0).length < 4) {
              finalStory = generateFallbackStory(nama, tglLahir, profesi, kota, umur);
          }
  
          const caption = `🎭 *CHARACTER STORY - ${nama.toUpperCase()}*
  
  📝 *Qawaneen Check:*
  • Paragraf: ✅ ${finalStory.split(/\n\s*\n/).filter(p => p.trim().length > 0).length} Paragraf
  • 5 Spasi: ✅
  • Bahasa: ✅ Baku
  • SS Date: ${new Date().toLocaleDateString('id-ID')}
  
  ${finalStory.trim()}
  
  ━━━━━━━━━━━━━━━━
  🔗 *Request by:* ${m.pushName || 'User'}
  📅 *Date:* ${new Date().toLocaleString('id-ID')}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply("❌ Nakaam bana raha character story: " + e.message);
      }
  };
  
  handler.help = ["buatcs <nama|tanggal|profesi|kota>"];
  handler.tags = ["samp"];
  handler.command = /^(buatcs|makecs|createstory)$/i;
  
  handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
