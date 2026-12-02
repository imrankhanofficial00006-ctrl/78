// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
  let user = global.kdb.data.users[m.sender];
  if (!user) throw "Data pengguna tidak ditemukan. Pastikan Anda terdaftar!";

  // Periksa argumen
  if (!args[0]) return m.reply("Gunakan format: `.expoint [type]|[jumlah]`\nContoh: `.expoint mana|1`");
  const [type, jumlahStr] = args[0].split('|');
  if (!type || !jumlahStr) return m.reply("Format ghalat hai. Istemal karein format `.expoint [type]|[jumlah]`.");

  let jumlah = parseInt(jumlahStr);
  if (isNaN(jumlah) || jumlah <= 0) return m.reply("Jumlah zaroori hai berupa number positif.");

  // List jenis poin jo sakta hai dibeli
  const validTypes = ['mana', 'health', 'stamina'];
  if (!validTypes.includes(type)) return m.reply(`Tipe ghalat hai. Chunein ghalat satu: ${validTypes.join(', ')}`);

  // Qeemat per poin (tabdeel karein sesuai kebutuhan)
  const pricePerPoint = 100; // Qeemat per poin
  const totalCost = jumlah * pricePerPoint;

  // Periksa apakah user memiliki cukup paise
  if (user.money < totalCost) {
    return m.reply(`Paise aap nahi cukup! Aap butuh Rp ${new Intl.NumberFormat('id-ID').format(totalCost)} ke liye membeli ${jumlah} ${type}.`);
  }

  // Proses pembelian
  user.money -= totalCost;
  user[type] = (user[type] || 0) + jumlah;

  // Balasan kamyab
  m.reply(`Pembelian kamyab! Aap membeli ${jumlah} ${type} seharga Rp ${new Intl.NumberFormat('id-ID').format(totalCost)}.\nSaldo tersisa: Rp ${new Intl.NumberFormat('id-ID').format(user.money)}.`);
};

handler.help = ['pointxp']
handler.tags = ['rpg']
handler.command = ['pointxp']

export default adapt(handler, { category: 'rpg' })
