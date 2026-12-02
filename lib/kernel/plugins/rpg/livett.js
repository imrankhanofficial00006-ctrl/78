// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { text }) => {
    let who = m.sender;
    const user = global.kdb.data.users[who];

    if (!user.tiktok || !user.tiktok.username) {
        return m.reply('❌ Aap abhi nahi memiliki akun TikTok. Banayein akun terlebih dahulu ke sath command *.creatett <username>*');
    }

    const cooldown = 2 * 60 * 1000;
    if (user.tiktok.cooldown && Date.now() - user.tiktok.cooldown < cooldown) {
        const remaining = Math.ceil((cooldown - (Date.now() - user.tiktok.cooldown)) / 1000);
        return m.reply(`⏳ Aap naya saja melakukan live. Intezar karein ${remaining} second dobara ke liye live berikutnya.`);
    }

    const liveTitle = text || 'Live TikTok Seru!';
    const randomViews = Math.floor(Math.random() * 500) + 100;
    const randomLikes = Math.floor(Math.random() * 300) + 50;
    const randomFollowers = Math.floor(Math.random() * 50) + 10;

    user.tiktok.views += randomViews;
    user.tiktok.likes += randomLikes;
    user.tiktok.followers += randomFollowers;
    user.tiktok.cooldown = Date.now();

    m.reply(`
🎥 **Live TikTok Khatam!**
📢 **Unwan Live**: ${liveTitle}
👁️ **Views**: ${randomViews}
❤️ **Likes**: ${randomLikes}
⭐ **Followers Naya**: ${randomFollowers}

📌 Istemal karein command *.akuntt* ke liye melihat profil Aap. Live berikutnya sakta hai dilakukan mein 2 minute.
    `.trim());

    setTimeout(() => {
        m.reply(`✅ Aap ho chuka sakta hai melakukan live TikTok dobara! Istemal karein command *.livett <unwan>* ke liye memulai.`);
    }, cooldown);
};

handler.help = ['livett <judul>'];
handler.tags = ['rpg']
handler.command = /^(livett)$/i;

export default adapt(handler, { category: 'rpg' })
