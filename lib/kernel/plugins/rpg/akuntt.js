// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m) => {
    let who = m.sender;
    const user = global.kdb.data.users[who];

    if (!user.tiktok || !user.tiktok.username) {
        return m.reply('❌ Aap abhi nahi memiliki akun TikTok! Istemal karein command *.creatett <username>* ke liye bana raha akun.');
    }

    const { username, followers = 0, likes = 0, views = 0 } = user.tiktok;

    m.reply(`
📱 **Profil TikTok Aap** 📱

🔹 **Username**: ${username}
⭐ **Followers**: ${followers}
❤️ **Likes**: ${likes}
👁️ **Views**: ${views}

Istemal karein command *.livett <unwan>* ke liye memulai siaran langsung.
    `.trim());
};

handler.help = ['akuntt']
handler.tags = ['rpg']
handler.command = ['akuntt']

export default adapt(handler, { category: 'rpg' })
