// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args, usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];

    try {
        if (command === 'createakun') {
            if (args.length === 0) {
                return m.reply("Silakan masukkan nama akun YouTube Anda.\nContoh: .createakun Ponta Yete");
            }

            // Menggabungkan sab argumen menjadi satu string (naam akun YouTube)
            let youtubeAccountName = args.join(' ');

            // Set naam akun YouTube ke liye user
            user.youtube_account = youtubeAccountName;
            m.reply(`Akun YouTube Aap telah kamyab banaya gaya/diedit\nchannel: ${youtubeAccountName}`);
        } else if (/live/i.test(command) && args[0] === 'youtuber') {
            // Periksa apakah user memiliki akun YouTube
            if (!user.youtube_account) {
                return m.reply("Buat akun terlebih dahulu\nKetik: .createakun");
            }

            // Kode eksisting ke liye command 'live youtuber'
            // ...
        } else {
            return await m.reply("Perintah tidak dikenali.\n*.akunyt*\n> ᴜɴᴛᴜᴋ ᴍᴇɴɢᴇᴄᴇᴋ ᴀᴋᴜɴ ʏᴏᴜᴛᴜʙᴇ ᴀɴᴅᴀ\n*.live [judul live]*\n> ᴜɴᴛᴜᴋ ᴍᴇᴍᴜʟᴀɪ ᴀᴋᴛɪᴠɪᴛᴀs ʟɪᴠᴇ sᴛʀᴇᴀᴍɪɴɢ.");
        }
    } catch (err) {
        m.reply("Error\n\n\n" + err.stack);
    }
};

// Metadata
handler.help = ['createakunyt createakun']
handler.tags = ['rpg']
handler.command = ['createakunyt', 'createakun']
handler.as = 'createakun'
handler.register = true;
handler.group = true;

export default adapt(handler, { category: 'rpg' })
