// cr: Abdul MD
// tools/rchv2 — React paigham WhatsApp Channel (VamxAPI)
// Endpoint & API key Nahi ditulis di file ye. Isi di settings.js:
//   global.APIs.rchv2          -> alamat endpoint
//   global.apiKeys.rchv2       -> API key
// (ya lewat env: RCHV2_URL / RCHV2_API_KEY — env diprioritaskan). Key boleh terenkripsi: node scripts/encrypt-key.js <key>
const axios = require('axios');
const { decrypt } = require('../../lib/secret'); // nilai bentuk enc:v1:... dibuka automatic, nilai biasa tetap jalan

const LINK_RE = /https?:\/\/(?:www\.)?whatsapp\.com\/channel\/[A-Za-z0-9_-]+\/\d+/i;
const EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?/gu;

const getCfg = () => ({
  url: process.env.RCHV2_URL || (global.APIs && global.APIs.rchv2) || '',
  key: decrypt(process.env.RCHV2_API_KEY || (global.apiKeys && global.apiKeys.rchv2) || '')
});

module.exports = {
  name: 'rchv2',
  command: ['rchv2', 'reactchv2', 'reactchannelv2'],
  category: 'tools',
  desc: 'React paigham WhatsApp Channel (v2)',
  usage: '<link paigham channel> <emoji>',
  run: async ({ sock, msg, from, text, prefix, reply }) => {
    const { url: endpoint, key } = getCfg();
    if (!endpoint || !key) {
      return reply('❌ Fitur rchv2 belum dikonfigurasi.\nIsi `global.APIs.rchv2` dan `global.apiKeys.rchv2` di settings.js.');
    }

    const q = String(text || '').trim();
    const link = (q.match(LINK_RE) || [])[0];
    if (!link) {
      return reply(
        `Misaal:\n${prefix || '.'}rchv2 https://whatsapp.com/channel/0029VaXXXX/123 🔥❤️\n\n` +
        'Link harus berupa link *pesan* channel (ada angka di akhir).'
      );
    }

    const emojis = (q.replace(link, '').match(EMOJI_RE) || []).join('') || '👍';
    const react = (e) => sock.sendMessage(from, { react: { text: e, key: msg.key } }).catch(() => {});

    try {
      await react('⏳');
      const headers = { 'x-api-key': key, 'Content-Type': 'application/json' };
      let data;
      try {
        ({ data } = await axios.post(endpoint, { url: link, emoji: emojis }, { headers, timeout: 60000 }));
      } catch (e) {
        const st = e.response && e.response.status;
        if (st !== 404 && st !== 405) throw e;
        // endpoint ternyata GET
        ({ data } = await axios.get(endpoint, { params: { url: link, emoji: emojis }, headers, timeout: 60000 }));
      }

      const ok = data && (data.status === true || data.success === true || data.status === 'success' || data.code === 200);
      if (!ok) {
        await react('❌');
        return reply('❌ Nakaam: ' + ((data && (data.message || data.msg || data.error)) || 'Respons tidak valid'));
      }

      await react('✅');
      return reply(`✅ *Reaction kamyab bheja gaya*\n\n💫 Reaction : ${emojis}\n🔗 Target : ${link}`);
    } catch (err) {
      // mat log objek error utuh (berisi header/API key)
      console.error('[RCHV2]', err.message);
      await react('❌');
      const m = (err.response && err.response.data && (err.response.data.message || err.response.data.error)) || err.message;
      return reply('❌ Error: ' + (typeof m === 'object' ? JSON.stringify(m) : m));
    }
  }
};
