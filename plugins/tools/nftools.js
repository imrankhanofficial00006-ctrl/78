// cr: Abdul MD
// tools/nftools — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/nftools.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "nftools",
  "command": [
    "nftools",
    "nfcreate"
  ],
  "category": "tools",
  "desc": "banayein akun melalui NF Tools aur menampilkan Link Result API",
  "usage": ".nftools",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/nftools", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nftools.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { extractLinks, extractApiMessage, logApiResponse } = require("../../lib/ext/src/lib/haimiya-link-extract.js");
  
  const API_KEY = 'EB4F';
  const ENDPOINT = '/nftools/create';
  
  // Memanggil API NF Tools ke sath timeout ke liye mencegah command menggantung.
  async function fetchNFTools(query = '') {
      try {
          let url = `https://api.yonzofficial.cloud${ENDPOINT}?apikey=${encodeURIComponent(API_KEY)}&plan=premium`;
          if (query) url += `&query=${encodeURIComponent(query)}`;
  
          const res = await axios.get(url, { timeout: 20000 });
          return { ok: true, data: res.data };
      } catch (e) {
          const responseData = e.response?.data;
          const msg = responseData
              ? (typeof responseData === 'object' ? JSON.stringify(responseData) : String(responseData))
              : e.message;
          return { ok: false, why: msg || 'Permintaan gagal tanpa detail dari API.' };
      }
  }
  
  const pluginConfig = {
      name: 'nftools',
      alias: ['nfcreate'],
      category: 'tools',
      description: 'Bana raha akun melalui NF Tools aur menampilkan link nateeja API',
      usage: '.nftools',
      example: '.nftools',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true,
  };
  
  async function handler(m, { text = '' } = {}) {
      const input = String(text || '').trim();
  
      await m.reply('⏳ *Bana raha akun & menyiapkan link...*');
      const res = await fetchNFTools(input);
  
      if (!res.ok) {
          return m.reply(`❌ *Nakaam bana raha akun:* ${res.why}`);
      }
  
      const links = extractLinks(res.data);
      if (!links) {
          logApiResponse('NFTOOLS', res.data);
          const apiMsg = extractApiMessage(res.data);
          return m.reply('❌ *Nakaam mendapatkan link nateeja pembuatan.* Koshish karein beberapa waqt dobara.' + (apiMsg ? `\n\n📝 Paigham API: ${apiMsg}` : ''));
      }
  
      const caption =
          `✨ *NF TOOLS — Nateeja PEMBUATAN* ✨\n\n` +
          `Link nateeja API ke liye perangkat aap:\n\n` +
          `📱 *Link Android:*\n${links.andro}\n\n` +
          `💻 *Link PC / Browser:*\n${links.pc}\n\n` +
          `📺 *Link Smart TV:*\n${links.tv}\n\n` +
          `🎉 Ikuti petunjuk jo tersedia par link nateeja API.`;
  
      return m.reply(caption);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
