// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

/*
 * Netflix Token Generator (.nftoken, .netflixtoken, .nftv)
 * API key: settings.js -> global.apikeyvamx (atau env VAMX_API_KEY)
 */

const axios = require('axios');

let handler = async (m, { KUREZA, text, Reply, prefix, isCreator, isPremium, checkLimit, addLimit }) => {
    const react = (e) => KUREZA.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => {});
    const apiKey = process.env.VAMX_API_KEY || global.apikeyvamx || (global.apiKeys && global.apiKeys.vamx) || '';
    if (!apiKey) return Reply('❌ API key belum diisi. Isi `global.apikeyvamx` di settings.js.');

    if (typeof checkLimit === 'function' && checkLimit(m.sender, isPremium, isCreator)) {
        return Reply(global.mess?.limit || '❌ Limit harian kamu habis!');
    }

    const q = String(text || m.quoted?.text || '').trim();
    try {
        await react('⏳');
        const { data } = await axios.post(
            'https://vamxapi.my.id/api/v1/tools/netflix-token',
            { cookie: q },
            { headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' }, timeout: 90000 }
        );

        if (!data || data.status === false) {
            await react('❌');
            return Reply('Gagal: ' + (data && data.message ? data.message : 'Respons ghalat hai'));
        }

        const r = data.result || data.data || data;
        const nftoken = r.nftoken || r.token || '-';
        const links = r.links || r.urls || {};
        const pc = links.pc || r.pc || r.pcLink || '-';
        const android = links.android || r.android || r.androidLink || '-';
        const tv = links.tv || links.smarttv || r.tv || r.smartTvLink || '-';

        let caption = `╭─── *NETFLIX TOKEN* ───\n`;
        caption += `│ ✅ *Kamyab Banaya gaya*\n│\n`;
        caption += `│ *NFToken:*\n│ ${nftoken}\n│\n`;
        caption += `│ *Auto Login Links:*\n`;
        caption += `│ 💻 PC : ${pc}\n`;
        caption += `│ 📱 Android : ${android}\n`;
        caption += `│ 📺 Smart TV : ${tv}\n`;
        caption += `╰───────────────────`;
        if (r.cookie) caption += `\n\n*Cookie:* ${String(r.cookie).slice(0, 40)}...`;

        if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);
        await react('✅');
        return Reply(caption);
    } catch (err) {
        console.error('[NFTOKEN]', err.message);
        await react('❌');
        return Reply('Error: ' + ((err.response && err.response.data && err.response.data.message) || err.message || err));
    }
};

handler.command = ['nftoken', 'netflixtoken', 'nftv'];
handler.help = ['nftoken <cookie>'];
handler.tags = ['tools'];
handler.limit = true;

module.exports = handler;
