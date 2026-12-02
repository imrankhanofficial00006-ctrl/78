// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

/*
 * React Channel v2 (.rch2, .reactch2) — berdiri sendiri dari .rch
 * Urutan metode (ubah lewat global.rch2Order di settings.js):
 *   1. faa    — api-faa.my.id  GET /faa/react-channel   (tanpa API key)
 *   2. native — socket bot sendiri (newsletterReactMessage)
 *   3. cloud  — api-cloud.my.id/tools/rchv2 (cadangan terakhir)
 * Pakai limit bot biasa (1 limit per reaksi, hanya terpotong kalau berhasil).
 * Basis API faa bisa diganti lewat global.APIs.faa.
 */

const axios = require('axios');

const DEFAULT_ORDER = ['faa', 'native', 'cloud'];

function parseChannelUrl(url) {
    const match = String(url || '').trim().match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)(?:\/(\d+))?/i);
    if (!match) return null;
    return { code: match[1], serverId: match[2] || null };
}

// paigham error agar respons API menandakan nakaam, null agar kamyab
function apiFailure(data) {
    if (data == null || data === '' || (typeof data === 'string' && /^\s*</.test(data))) {
        return 'API tidak mengembalikan respons yang valid';
    }
    const st = String(data.status).toLowerCase();
    const failed =
        data.status === false ||
        data.success === false ||
        data.ok === false ||
        ['error', 'failed', 'fail'].includes(st) ||
        (typeof data.status === 'number' && data.status >= 400) ||
        !!data.error;
    if (!failed) return null;
    const raw = typeof data === 'string' ? data : JSON.stringify(data);
    const why = data?.message || data?.msg || data?.error || raw.slice(0, 200) || 'API menolak permintaan';
    return typeof why === 'string' ? why : JSON.stringify(why);
}

const PROVIDERS = {
    // 1. api-faa.my.id
    async faa({ link, emoji }) {
        const base = String(global.APIs?.faa || 'https://api-faa.my.id').replace(/\/+$/, '');
        const res = await axios.get(`${base}/faa/react-channel`, {
            // naam parameter bheja gaya lengkap kyunke dokumentasi endpoint nahi tersedia
            params: { url: link, link, emoji, reaction: emoji },
            timeout: 20000
        });
        console.log('[rch2] respons faa:', JSON.stringify(res.data));
        const bad = apiFailure(res.data);
        if (bad) throw new Error(bad);
        return 'api-faa.my.id';
    },
    // 2. socket native
    async native({ sock, link, emoji }) {
        const p = parseChannelUrl(link);
        if (!p?.serverId) throw new Error('link nahi punya id postingan');
        if (typeof sock?.newsletterReactMessage !== 'function' || typeof sock?.newsletterMetadata !== 'function') {
            throw new Error('socket abhi nahi mendukung reaksi saluran');
        }
        const meta = await sock.newsletterMetadata('invite', p.code);
        if (!meta?.id) throw new Error('saluran nahi mila');
        await sock.newsletterReactMessage(meta.id, p.serverId, emoji);
        return 'Socket WhatsApp';
    },
    // 3. cloud
    async cloud({ link, emoji }) {
        const res = await axios.get('https://api-cloud.my.id/tools/rchv2', { params: { link, emoji }, timeout: 15000 });
        console.log('[rch2] respons cloud:', JSON.stringify(res.data));
        const d = res.data || {};
        if (!(d.status === true || d.status === 200 || d.success)) throw new Error(d.message || d.msg || 'gagal mengirim reaksi');
        return 'Cloud API';
    }
};

const short = (e) => {
    const rd = e?.response?.data;
    const msg = (rd && (rd.message || rd.msg || rd.error || (typeof rd === 'string' ? rd : JSON.stringify(rd)))) || e?.message || 'error';
    return String(typeof msg === 'string' ? msg : JSON.stringify(msg)).replace(/\s+/g, ' ').slice(0, 90);
};

let handler = async (m, { KUREZA, text, command, prefix, Reply, isCreator, isPremium, checkLimit, addLimit }) => {
    const p = prefix || '.';
    const cmd = command || 'rch2';

    if (!text) {
        return Reply(
            `❌ *Format Ghalat!*\n\n` +
            `Istemal karein format:\n> \`${p}${cmd} <url-paigham-channel> <emoji>\`\n\n` +
            `Misaal:\n> \`${p}${cmd} https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D/123 👍\``
        );
    }

    const args = text.trim().split(/\s+/);
    const targetUrl = args[0];
    const reactionEmoji = args[1] || '👍';

    if (!parseChannelUrl(targetUrl)) {
        return Reply('❌ URL tidak valid. Pastikan format URL WhatsApp Channel benar (contoh: https://whatsapp.com/channel/...)');
    }
    if ([...reactionEmoji].length > 8) return Reply('❌ Reaksi kepanjangan, pakai emoji saja.');

    if (typeof checkLimit === 'function' && checkLimit(m.sender, isPremium, isCreator)) {
        return Reply(global.mess?.limit || '❌ Limit harian kamu habis!');
    }

    const order = (Array.isArray(global.rch2Order) && global.rch2Order.length ? global.rch2Order : DEFAULT_ORDER).filter((k) => PROVIDERS[k]);
    const errors = [];
    for (const name of order) {
        try {
            const via = await PROVIDERS[name]({ sock: KUREZA, link: targetUrl, emoji: reactionEmoji });
            if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);
            return Reply(
                `✅ *REACTION CHANNEL Kamyab!*\n\n` +
                `📢 *Link:* ${targetUrl}\n` +
                `💬 *Reaction:* ${reactionEmoji}\n` +
                `⚙️ *Metode:* ${via}`
            );
        } catch (e) {
            const why = short(e);
            console.log(`[rch2] ${name} gagal:`, why);
            errors.push(`${name}: ${why}`);
        }
    }

    return Reply(`❌ *Bhejne mein nakami hui reaction ke channel:*\n${errors.map((x) => `> ${x}`).join('\n')}\n\n_Limit aap nahi terpotong._`);
};

handler.command = ['rch2', 'reactch2'];
handler.help = ['rch2 <url pesan channel> [emoji]'];
handler.tags = ['tools'];
handler.limit = true;

module.exports = handler;
