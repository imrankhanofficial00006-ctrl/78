// cr: Abdul MD
// fun/gachawaifu — satu file: metadata + kode feature (gabungan se engine7/plugins/fun/gachawaifu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachaistri",
  "command": [
    "gachaistri"
  ],
  "category": "fun",
  "desc": "Gacha waifu impianmu, jaga perasaannya, aur jadikan dia pasanganmu!",
  "usage": ".gachawaifu | .waifuku | .tinggalinwaifu",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/gachawaifu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachawaifu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: ["gachawaifu", "waifuaction", "tinggalinwaifu", "waifuku", "istriku"],
    alias: ["gachaistri"],
    category: "fun",
    description: "Gacha waifu impianmu, jaga perasaannya, aur jadikan dia pasanganmu!",
    usage: ".gachawaifu | .waifuku | .tinggalinwaifu",
    example: ".gachawaifu",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  // semoga  aja game ye seru
  
  const waifuPool = [
    // Common (50% weight)
    { name: "Sakura Haruno", age: 16, height: "161 cm", weight: "45 kg", tier: "Common", keyword: "Sakura Haruno aesthetic icon", weightChance: 50 },
    { name: "Hinata Hyuga", age: 16, height: "160 cm", weight: "45 kg", tier: "Common", keyword: "Hinata Hyuga aesthetic anime", weightChance: 50 },
    { name: "Asuna Yuuki", age: 17, height: "168 cm", weight: "55 kg", tier: "Common", keyword: "Asuna Yuuki icon", weightChance: 50 },
    { name: "Ochako Uraraka", age: 15, height: "156 cm", weight: "43 kg", tier: "Common", keyword: "Ochako Uraraka aesthetic", weightChance: 50 },
    { name: "Nobara Kugisaki", age: 16, height: "160 cm", weight: "45 kg", tier: "Common", keyword: "Nobara Kugisaki anime icon", weightChance: 50 },
    { name: "Nami", age: 20, height: "170 cm", weight: "50 kg", tier: "Common", keyword: "Nami one piece aesthetic", weightChance: 50 },
    { name: "Nico Robin", age: 30, height: "188 cm", weight: "60 kg", tier: "Common", keyword: "Nico Robin aesthetic", weightChance: 50 },
    { name: "Rukia Kuchiki", age: 15, height: "144 cm", weight: "33 kg", tier: "Common", keyword: "Rukia Kuchiki icon", weightChance: 50 },
    { name: "Chizuru Mizuhara", age: 20, height: "162 cm", weight: "48 kg", tier: "Common", keyword: "Chizuru Mizuhara aesthetic", weightChance: 50 },
    { name: "Ruka Sarashina", age: 18, height: "153 cm", weight: "43 kg", tier: "Common", keyword: "Ruka Sarashina icon", weightChance: 50 },
    { name: "Lucy Heartfilia", age: 17, height: "165 cm", weight: "47 kg", tier: "Common", keyword: "Lucy Heartfilia aesthetic icon", weightChance: 50 },
    { name: "Erza Scarlet", age: 19, height: "169 cm", weight: "50 kg", tier: "Common", keyword: "Erza Scarlet aesthetic icon", weightChance: 50 },
  
    // Rare (30% weight)
    { name: "Miku Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Miku Nakano aesthetic icon", weightChance: 30 },
    { name: "Nino Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Nino Nakano aesthetic icon", weightChance: 30 },
    { name: "Yotsuba Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Yotsuba Nakano icon", weightChance: 30 },
    { name: "Itsuki Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Itsuki Nakano icon", weightChance: 30 },
    { name: "Ichika Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Ichika Nakano icon", weightChance: 30 },
    { name: "Rem", age: 17, height: "154 cm", weight: "45 kg", tier: "Rare", keyword: "Rem ReZero aesthetic", weightChance: 30 },
    { name: "Ram", age: 17, height: "154 cm", weight: "45 kg", tier: "Rare", keyword: "Ram ReZero aesthetic", weightChance: 30 },
    { name: "Shinobu Kocho", age: 18, height: "151 cm", weight: "37 kg", tier: "Rare", keyword: "Shinobu Kocho aesthetic", weightChance: 30 },
    { name: "Mitsuri Kanroji", age: 19, height: "167 cm", weight: "56 kg", tier: "Rare", keyword: "Mitsuri Kanroji aesthetic", weightChance: 30 },
    { name: "Nezuko Kamado", age: 14, height: "153 cm", weight: "45 kg", tier: "Rare", keyword: "Nezuko Kamado aesthetic", weightChance: 30 },
    { name: "Abdul MD Shinomiya", age: 17, height: "158 cm", weight: "46 kg", tier: "Rare", keyword: "Abdul MD Shinomiya aesthetic", weightChance: 30 },
  
    // Epic (15% weight)
    { name: "Elaina", age: 18, height: "155 cm", weight: "45 kg", tier: "Epic", keyword: "Elaina wandering witch aesthetic icon", weightChance: 15 },
    { name: "Yor Forger", age: 27, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Yor Forger aesthetic icon", weightChance: 15 },
    { name: "Makima", age: 24, height: "173 cm", weight: "58 kg", tier: "Epic", keyword: "Makima aesthetic icon", weightChance: 15 },
    { name: "Power", age: 17, height: "170 cm", weight: "52 kg", tier: "Epic", keyword: "Power chainsaw man aesthetic", weightChance: 15 },
    { name: "Aqua", age: 17, height: "158 cm", weight: "47 kg", tier: "Epic", keyword: "Aqua konosuba aesthetic", weightChance: 15 },
    { name: "Hu Tao", age: 18, height: "155 cm", weight: "46 kg", tier: "Epic", keyword: "Hu Tao aesthetic icon", weightChance: 15 },
    { name: "Raiden Shogun", age: 500, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Raiden Shogun aesthetic icon", weightChance: 15 },
    { name: "Furina", age: 500, height: "155 cm", weight: "45 kg", tier: "Epic", keyword: "Furina aesthetic icon", weightChance: 15 },
    { name: "Ganyu", age: 3000, height: "158 cm", weight: "48 kg", tier: "Epic", keyword: "Ganyu aesthetic icon", weightChance: 15 },
    { name: "Kafka", age: 25, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Kafka honkai star rail aesthetic", weightChance: 15 },
    { name: "Firefly", age: 20, height: "158 cm", weight: "47 kg", tier: "Epic", keyword: "Firefly honkai star rail aesthetic", weightChance: 15 },
  
    // Legendary (5% weight)
    { name: "Abdul MD", age: 16, height: "170 cm", weight: "55 kg", tier: "Legendary", keyword: "Abdul MD aesthetic icon", weightChance: 5 },
    { name: "Kurumi Tokisaki", age: 17, height: "157 cm", weight: "46 kg", tier: "Legendary", keyword: "Kurumi Tokisaki aesthetic", weightChance: 5 },
    { name: "Saber (Artoria)", age: 24, height: "154 cm", weight: "42 kg", tier: "Legendary", keyword: "Saber Artoria Pendragon icon", weightChance: 5 },
    { name: "Frieren", age: 1000, height: "152 cm", weight: "40 kg", tier: "Legendary", keyword: "Frieren aesthetic icon", weightChance: 5 },
    { name: "Abdul MD", age: 20, height: "151 cm", weight: "42 kg", tier: "Legendary", keyword: "Abdul MD aesthetic icon", weightChance: 5 },
    { name: "Eula", age: 22, height: "172 cm", weight: "53 kg", tier: "Legendary", keyword: "Eula aesthetic icon", weightChance: 5 },
    { name: "Rias Gremory", age: 18, height: "172 cm", weight: "58 kg", tier: "Legendary", keyword: "Rias Gremory aesthetic icon", weightChance: 5 },
    { name: "Akeno Himejima", age: 18, height: "168 cm", weight: "54 kg", tier: "Legendary", keyword: "Akeno Himejima aesthetic icon", weightChance: 5 },
    { name: "Esdeath", age: 20, height: "170 cm", weight: "56 kg", tier: "Legendary", keyword: "Esdeath aesthetic icon", weightChance: 5 },
  ];
  
  async function getWaifuImage(keyword) {
    try {
      const res = await axios.get(`https://api.cuki.biz.id/api/search/pinterest?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&query=${encodeURIComponent(keyword)}&type=image`);
      const results = res.data?.data?.results;
      if (results && results.length > 0) {
        const validImages = results.filter((item) => item.image_url);
        if (validImages.length > 0) {
          const limit = Math.min(15, validImages.length);
          return validImages[Math.floor(Math.random() * limit)].image_url;
        }
      }
    } catch (e) {
      console.error("[GachaWaifu] Pinterest API error:", e.message);
    }
    return "https://i.pinimg.com/736x/8f/3e/2a/8f3e2a77ec65cdbcfad4ff3bc17e825f.jpg";
  }
  
  async function getBuffer(url) {
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
      return Buffer.from(res.data);
    } catch {
      return null;
    }
  }
  
  function rollWaifu() {
    const totalWeight = waifuPool.reduce((acc, w) => acc + w.weightChance, 0);
    let random = Math.random() * totalWeight;
    for (const waifu of waifuPool) {
      random -= waifu.weightChance;
      if (random <= 0) return waifu;
    }
    return waifuPool[waifuPool.length - 1];
  }
  
  async function sendWaifuMessage(m, sock, waifu, textContent, customButtons = null) {
    let imgBuffer = null;
    if (waifu.imageUrl) {
      imgBuffer = await getBuffer(waifu.imageUrl);
    }
    if (!imgBuffer) {
      const newUrl = await getWaifuImage(waifu.keyword);
      waifu.imageUrl = newUrl;
      imgBuffer = await getBuffer(newUrl) || Buffer.alloc(0);
    }
  
    const media = await prepareWAMessageMedia(
      { image: imgBuffer },
      { upload: sock.waUploadToServer }
    );
  
    let buttons = customButtons;
    if (!buttons) {
      if (waifu.affection < 80) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🚶‍♂️ Jalan-jalan", id: `${m.prefix}waifuaction jalanjalan` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Ke Kafe", id: `${m.prefix}waifuaction kafe` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎬 Nonton Bioskop", id: `${m.prefix}waifuaction bioskop` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛍️ Belanja", id: `${m.prefix}waifuaction belanja` }) },
        ];
      } else if (waifu.affection < 100) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Peluk", id: `${m.prefix}waifuaction peluk` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Cium", id: `${m.prefix}waifuaction cium` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛏️ Tidur Bareng", id: `${m.prefix}waifuaction tidur` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Mandi Bareng", id: `${m.prefix}waifuaction mandi` }) },
        ];
      } else {
        if (!waifu.married) {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💍 Nikahi Dia", id: `${m.prefix}waifuaction nikah` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💝 Minta Hadiah", id: `${m.prefix}waifuaction hadiah` }) },
          ];
        } else {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👨‍👩‍👦 Bermesraan", id: `${m.prefix}waifuaction mesra` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💌 Rayu Istrimu", id: `${m.prefix}waifuaction rayu` }) },
          ];
        }
      }
    }
  
    let footerText = "❤️ Jaga terus perasaannya ya!";
    if (customButtons) footerText = "💭 Dia menunggu jawabanmu...";
    else if (waifu.married) footerText = "❤️ Kamu sudah menikahinya!";
  
    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
          },
          interactiveMessage: {
            body: { text: textContent },
            footer: { text: footerText },
            header: {
              title: `🌟 *${waifu.tier.toUpperCase()} TIER WAIFU* 🌟`,
              subtitle: waifu.name,
              hasMediaAttachment: true,
              imageMessage: media.imageMessage
            },
            nativeFlowMessage: { buttons }
          }
        }
      }
    }, { quoted: m });
  
    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    if (!user) return;
  
    const cmd = m.command.toLowerCase();
    if (cmd === "waifuku" || cmd === "istriku") {
      if (!user.waifu) {
        return m.reply(`⚠️ *Aap abhi nahi memiliki waifu!*\nSilakan ketik *${m.prefix}gachawaifu* ke liye memulainya!`);
      }
      m.react("🕕");
      const waifu = user.waifu;
      let statusPernikahan = waifu.married ? "Telah Menikah 💍" : "Pendekatan 💖";
      const textContent = `📸 *STATUS WAIFU Aap* 📸\n\n` +
        `💖 *Naam Lengkap:* ${waifu.name}\n` +
        `🎂 *Usia:* ${waifu.age} saal\n` +
        `💎 *Tier:* ${waifu.tier}\n` +
        `💞 *Affection:* ${waifu.affection}/100\n` +
        `💍 *Status:* ${statusPernikahan}\n\n` +
        `Lanjutkan interaksi ke sath memilih ghalat satu aksi kencan di bawah ye!`;
  
      m.react("✅");
      return await sendWaifuMessage(m, sock, waifu, textContent, null);
    }
    if (cmd === "tinggalinwaifu") {
      if (!user.waifu) {
        return m.reply(`⚠️ *Aap bahkan abhi nahi punya waifu!* Apa jo chahte hain ditinggalin? Halu ya?`);
      }
  
      const waifuName = user.waifu.name;
      const waifuJid = 'waifu_' + waifuName.replace(/\s+/g, '') + '@s.whatsapp.net';
      if (user.waifu.married) {
        if (user.fun && user.fun.pasangan === waifuJid) {
          user.fun.pasangan = "";
        }
        db.setUser(waifuJid, { fun: { pasangan: "" } });
      }
  
      delete user.waifu;
      db.setUser(m.sender, user);
  
      m.react("💔");
      return m.reply(
        `💔 *Aap MEMUTUSKAN Ke liye MENINGGALKAN ${waifuName.toUpperCase()}!*\n\n` +
        `Aap mengemas barang-barangmu aur mengatakan kepadanya bahwa hubungan ye ho chuka nahi sakta hai dilanjutkan dobara. ` +
        `Dia menangis tersedu-sedu aur memohon agar aap tetap tinggal, namun hatimu ho chuka membeku.\n\n` +
        `Kalian kini resmi berpisah.`
      );
    }
    if (cmd === "gachawaifu" || cmd === "gachaistri") {
      if (user.waifu) {
        m.react("😡");
        let pesanStatus = user.waifu.married ? "Dia sudah menjadi istrimu!" : "Dia sangat mencintaimu!";
        return m.reply(
          `⚠️ *Aap ho chuka memiliki waifu!*\n\n` +
          `Naam: *${user.waifu.name}*\n` +
          `Tier: *${user.waifu.tier}*\n` +
          `Affection: *${user.waifu.affection}/100*\n\n` +
          `Mat serakah! Jaga waifu jo aap miliki abhi. ${pesanStatus} Ketik *${m.prefix}waifuku* ke liye berinteraksi dengannya.`
        );
      }
  
      const sub = (m.args[0] || "").toLowerCase();
  
      if (sub !== "start") {
        const panduan = `💕 *SISTEM GACHA WAIFU* 💕\n\n` +
          `Simulasi kencan virtual interaktif. Dapatkan waifu impianmu, dekati hatinya, aur nikahi dia!\n\n` +
          `*PENGGUNAAN COMMAND:*\n` +
          `• *${m.prefix}gachawaifu* — Membuka menu panduan ye\n` +
          `• *${m.prefix}waifuku* — Membuka panel interaksi ke sath waifumu\n` +
          `• *${m.prefix}tinggalinwaifu* — Mencampakkan waifu aur mereset status\n\n` +
          `*PENJELASAN ALUR CERITA:*\n` +
          `1. Tekan tombol **Shuru karein Gacha** di bawah ke liye mendapatkan waifu pertamamu.\n` +
          `2. Akan maujood hai 3 Fase Hubungan berdasarkan Poin Cinta (Affection).\n` +
          `3. *Fase Pendekatan (< 80)*: Lakukan aksi standar (Kencan, Kafe). Pilihan jalan-jalanmu akan memengaruhi *mood* sang waifu!\n` +
          `4. *Fase Intim (80 - 99)*: Terbuka interaksi fisik. Hati-hati, agar aap mesum di waqt affection abhi bhi rendah, dia akan marah besar!\n` +
          `5. *Fase Menikah (100)*: Capai affection bhara hua aur nikahi dia ke liye mendapatkan *Reward Eksklusif* berupa koin aur limit melimpah!`;
  
        const msg = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: {
                body: { text: panduan },
                footer: { text: "Tekan tombol di bawah ke liye memulai talash jodohmu!" },
                nativeFlowMessage: {
                  buttons: [
                    { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎲 Mulai Gacha Sekarang!", id: `${m.prefix}gachawaifu start` }) }
                  ]
                }
              }
            }
          }
        }, { quoted: m });
        return await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
      }
  
      m.react("🕕");
      try {
        const waifuData = rollWaifu();
        const waifu = {
          ...waifuData,
          affection: 50,
          married: false,
          imageUrl: await getWaifuImage(waifuData.keyword)
        };
  
        user.waifu = waifu;
        db.setUser(m.sender, user);
  
        const textContent = `🎉 *SELAMAT! Aap MENDAPATKAN WAIFU Naya!* 🎉\n\n` +
          `💖 *Naam Lengkap:* ${waifu.name}\n` +
          `🎂 *Usia:* ${waifu.age} saal\n` +
          `📏 *Tinggi Badan:* ${waifu.height}\n` +
          `⚖️ *Berat Badan:* ${waifu.weight}\n` +
          `💎 *Tier:* ${waifu.tier}\n` +
          `💞 *Affection:* ${waifu.affection}/100\n\n` +
          `Meherbani kar ke chunein interaksi (kencan) di bawah ye ke liye memulai PDKT aur meningkatkan poin cintanya. Hati-hati mat sampai poin cintanya khatam ya!`;
  
        m.react("✅");
        await sendWaifuMessage(m, sock, waifu, textContent, null);
      } catch (err) {
        console.error(err);
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
      return;
    }
    if (cmd === "waifuaction") {
      if (!user.waifu) {
        m.react("❌");
        return m.reply(`Aap abhi nahi memiliki waifu! Meherbani kar ke ketik *${m.prefix}gachawaifu* ke liye mendapatkan waifu pertamamu.`);
      }
  
      const action = (m.args[0] || "").toLowerCase();
      let waifu = user.waifu;
      let responseText = "";
      let affectionChange = 0;
      if (action === "jalanjalan") {
        return sendWaifuMessage(m, sock, waifu, `Aap mengajak *${waifu.name}* jalan-jalan bersamamu. Chahte hain pergi kemana din ye?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🌳 Ke Taman", id: `${m.prefix}waifuaction kencan_taman` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🏢 Ke Mall", id: `${m.prefix}waifuaction kencan_mall` }) }
        ]);
      }
      if (action === "kafe") {
        return sendWaifuMessage(m, sock, waifu, `Kalian pergi ke kafe jo ho raha hits di kota. Chahte hain memesankan minuman apa untuknya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Kopi Pahit", id: `${m.prefix}waifuaction kencan_kopi` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🍵 Matcha Latte", id: `${m.prefix}waifuaction kencan_matcha` }) }
        ]);
      }
      if (action === "bioskop") {
        return sendWaifuMessage(m, sock, waifu, `Kalian berdiri di depan loket bioskop. Chahte hain chunein tiket film genre apa?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💞 Romantis", id: `${m.prefix}waifuaction kencan_romantis` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👻 Horor", id: `${m.prefix}waifuaction kencan_horor` }) }
        ]);
      }
      if (action === "belanja") {
        return sendWaifuMessage(m, sock, waifu, `Kalian berkeliling di pusat perbelanjaan elit. Aap chahte hain membelikannya hadiah apa?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👗 Baju Lucu", id: `${m.prefix}waifuaction kencan_baju` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💎 Perhiasan", id: `${m.prefix}waifuaction kencan_perhiasan` }) }
        ]);
      }
      const rejectIntimate = async () => {
        waifu.affection -= (Math.floor(Math.random() * 30) + 30);
        if (waifu.affection < 0) waifu.affection = 0;
        let outText = `💢 *PLAKK!!* Aap mencoba bersikap mesum kepada *${waifu.name}*, namun dia merasa kalian abhi nahi sedekat wo! Dia menamparmu ke sath keras aur memarahimu!`;
        await processAffection(outText, waifu.affection);
      };
  
      if (["peluk", "cium", "tidur", "mandi"].includes(action) && waifu.affection < 80) {
        return await rejectIntimate();
      }
  
      if (action === "peluk") {
        return sendWaifuMessage(m, sock, waifu, `Aap menatap *${waifu.name}* jo ho raha lengah. Bagaimana caramu memeluknya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🤗 Dari Belakang", id: `${m.prefix}waifuaction intim_belakang` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💑 Berhadapan", id: `${m.prefix}waifuaction intim_depan` }) }
        ]);
      }
      if (action === "cium") {
        return sendWaifuMessage(m, sock, waifu, `Wajah kalian kini bohat dekat, nafasnya terasa di wajahmu. Cium di bagian mana?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "😚 Kening", id: `${m.prefix}waifuaction intim_kening` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Bibir", id: `${m.prefix}waifuaction intim_bibir` }) }
        ]);
      }
      if (action === "tidur") {
        return sendWaifuMessage(m, sock, waifu, `Kalian merebahkan diri di atas ranjang jo empuk. Jantungmu berdebar kencang. Apa jo akan aap lakukan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Peluk Pulas", id: `${m.prefix}waifuaction intim_kelon` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🔥 Pemanasan", id: `${m.prefix}waifuaction intim_panas` }) }
        ]);
      }
      if (action === "mandi") {
        return sendWaifuMessage(m, sock, waifu, `*${waifu.name}* ho raha berendam di bathtub. Aap ikut dakhil hon ke dalamnya. Aap chahte hain menggosok bagian mana?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Punggung", id: `${m.prefix}waifuaction intim_punggung` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🧼 Bahu Depan", id: `${m.prefix}waifuaction intim_bahu` }) }
        ]);
      }
      if (action === "kencan_taman") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🌳 Suasana taman bohat sejuk. *${waifu.name}* bohat menikmati pemandangan aur ia tersenyum riang sambil menggandeng erat lenganmu!`;
      }
      else if (action === "kencan_mall") {
        affectionChange = Math.floor(Math.random() * 5) + 5;
        responseText = `🏢 Suasana mall cukup bising aur ramai. Kalian sirf berkeliling melihat barang-barang, namun dia tetap menghargai waqt bersamamu.`;
      }
      else if (action === "kencan_kopi") {
        affectionChange = -(Math.floor(Math.random() * 10) + 5);
        responseText = `☕ Ups, *${waifu.name}* ternyata nahi terlalu suka kopi hitam jo pahit! Wajahnya meringis waqt meminumnya. Mood-nya sedikit turun.`;
      }
      else if (action === "kencan_matcha") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `🍵 *${waifu.name}* bohat menyukai Matcha Latte manis pesananmu! Dia terlihat bohat gembira aur terus tersenyum manis padamu. Pilihan jo tepat!`;
      }
      else if (action === "kencan_romantis") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `💞 Menonton film romantis bana raha suasana hati kalian berdua mencair. Sepanjang film, dia diam-diam menyenderkan kepalanya di bahumu.`;
      }
      else if (action === "kencan_horor") {
        affectionChange = Math.floor(Math.random() * 10) + 15;
        responseText = `👻 *JUMPSCARE!* Kyunke ketakutan, *${waifu.name}* menjerit aur automatic memeluk lenganmu ke sath bohat kuat sepanjang film. Kalian jadi semakin dekat!`;
      }
      else if (action === "kencan_baju") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `👗 Aap membelikannya gaun jo bohat cantik. Ia langsung memakainya aur memamerkannya padamu ke sath pipi merona!`;
      }
      else if (action === "kencan_perhiasan") {
        affectionChange = Math.floor(Math.random() * 20) + 10;
        responseText = `💎 Aap membelikannya perhiasan mahal! Matanya berbinar bahagia aur ia bohat menghargai hadiah mewah darimu!`;
      }
      else if (action === "intim_belakang") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🤗 Aap memeluknya erat se belakang. *${waifu.name}* sedikit terkejut, namun ia merasa aman aur nyaman berada mein dekapanmu.`;
      }
      else if (action === "intim_depan") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `💑 Kalian saling berhadapan. Aap menarik pinggangnya ke sath pelan aur kalian saling menatap ke sath bhara hua kasih sayang.`;
      }
      else if (action === "intim_kening") {
        affectionChange = Math.floor(Math.random() * 10) + 5;
        responseText = `😚 Aap mengecup keningnya ke sath bhara hua kelembutan. Wo hai ciuman jo tulus aur membuatnya merasa bohat disayangi.`;
      }
      else if (action === "intim_bibir") {
        affectionChange = Math.floor(Math.random() * 15) + 15;
        responseText = `💋 Aap melumat bibirnya ke sath lembut namun bhara hua gairah. Ia membalas ciumanmu ke sath desahan kecil. Malam terasa bohat panjang.`;
      }
      else if (action === "intim_kelon") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🫂 Aap sirf memeluknya aur menepuk punggungnya hingga ia tertidur pulas. Senyum damai terlukis di wajah cantiknya.`;
      }
      else if (action === "intim_panas") {
        affectionChange = Math.floor(Math.random() * 20) + 15;
        responseText = `🔥 Aap memulai pemanasan lembut, mencium lehernya, aur bana raha wajahnya merah merona. Ia berbisik, "Tolong lembut ya malam ye..."`;
      }
      else if (action === "intim_punggung") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🛁 Aap menggosok punggungnya jo mulus ke sath lembut. Ia mendesah lega kyunke merasa rileks baad din jo panjang.`;
      }
      else if (action === "intim_bahu") {
        affectionChange = Math.floor(Math.random() * 15) + 15;
        responseText = `🧼 Aap menggosok bahu aur area sensitifnya. *${waifu.name}* merintih pelan, merasa malu tapi bohat menikmati sentuhanmu di mein air hangat.`;
      }
      else if (action === "nikah") {
        if (waifu.affection < 100) return m.reply(`⚠️ Poin affection abhi nahi mencapai 100! Mat terburu-buru melamar!`);
        if (waifu.married) return m.reply(`⚠️ Kalian kan ho chuka menikah!`);
  
        waifu.married = true;
        user.limit = (user.limit || 0) + 5000;
        user.koin = (user.koin || 0) + 100000;
  
        if (!user.fun) user.fun = {};
        const waifuJid = 'waifu_' + waifu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
        user.fun.pasangan = waifuJid;
        db.setUser(waifuJid, { fun: { pasangan: m.sender }, name: waifu.name });
  
        responseText = `💍 *Aap RESMI MENIKAH Ke sath ${waifu.name.toUpperCase()}!* 💍\n\nKamu berlutut di bawah bintang-bintang aur memberikan cincin berlian kepadanya. Dia menangis terharu aur berkata "Iya, main chahte hain menjadi milikmu selamanya!"\n\nSebagai hadiah pernikahan (Dowry), aap mendapatkan:\n- ⚡ 5000 Limit/Taqat\n- 💰 100,000 Balance/Koin\n\nStatus aap di feature \`.cekpacar\` kini resmi berpasangan dengannya!`;
        affectionChange = 0;
      }
      else if (action === "hadiah") {
        if (waifu.affection < 100) return m.reply(`⚠️ Dia abhi nahi cukup mencintaimu ke liye memberikan hadiah!`);
        affectionChange = 0;
        user.limit = (user.limit || 0) + 500;
        responseText = `💝 *${waifu.name}* ke sath senyum bahagia membawakanmu sebuah bekal cinta jo lezat!\nKamu mendapatkan ⚡ 500 Limit/Taqat!`;
      }
      else if (["mesra", "rayu"].includes(action)) {
        if (!waifu.married) return m.reply(`Aksi ye sirf ke liye pasangan suami istri!`);
        affectionChange = 0;
        responseText = `👨‍👩‍👦 Kalian berdua menikmati din-din manis jo damai sebagai pasangan suami istri jo harmonis. Cintanya padamu akan bertahan selamanya!`;
      }
      else {
        m.react("❓");
        return m.reply(`Aksi nahi dikenali. Meherbani kar ke istemal karein interaksi par tombol waifu.`);
      }
  
      async function processAffection(customResponseText, currentAffectionVal) {
        let finalResponseText = customResponseText || responseText;
        waifu.affection += affectionChange;
        if (waifu.affection > 100) waifu.affection = 100;
        if (waifu.affection < 0) waifu.affection = 0;
  
        let sign = affectionChange > 0 ? "+" : "";
        let affectionText = `💞 *Affection berubah:* ${sign}${affectionChange} (Total: ${waifu.affection}/100)`;
        if (waifu.affection === 100) affectionText = `💞 *Affection MAKSIMAL! (100/100)*`;
        if (affectionChange === 0) affectionText = `💞 *Affection:* ${waifu.affection}/100`;
  
        if (waifu.affection <= 0) {
          const leavingText = `💔 *${waifu.name.toUpperCase()} MENGHILANG Se KEHIDUPANMU!* 💔\n\n${finalResponseText}\n\n${affectionText}\n\nKarena kasih sayangnya padamu telah sahi-sahi khatam (mencapai 0), dia mengemasi tamam barang-barangnya secara diam-diam. Waqt aap bangun, dia ho chuka pergi aur meninggalkan sebuah surat jo basah oleh air matanya. Aap telah kehilangan waifumu! Meherbani kar ke talash karein waifu lain agar hatimu ho chuka siap.\n*(Ketik ${m.prefix}gachawaifu ke liye memulai ulang)*`;
  
          if (waifu.married) {
            const waifuJid = 'waifu_' + waifu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
            if (user.fun && user.fun.pasangan === waifuJid) user.fun.pasangan = "";
            db.setUser(waifuJid, { fun: { pasangan: "" } });
          }
  
          delete user.waifu;
          db.setUser(m.sender, user);
  
          m.react("💔");
          return m.reply(leavingText);
        }
  
        user.waifu = waifu;
        db.setUser(m.sender, user);
  
        const updatedText = `${finalResponseText}\n\n${affectionText}`;
        m.react(waifu.affection === 100 ? "💍" : "✨");
        await sendWaifuMessage(m, sock, waifu, updatedText, null);
      }
  
      await processAffection();
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
