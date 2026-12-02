// cr: Abdul MD
// maker/fakeprofff — satu file: metadata + kode feature (gabungan se engine8/plugins/maker/fakeprofff.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "fakeprofff",
  "command": [
    "fakeprofff",
    "fakeprof",
    "fakeprofile",
    "fprof"
  ],
  "category": "maker",
  "desc": "Bikin Image Profile palsu ke sath 9 pilihan template (via API Cloud)",
  "usage": ".fakeprofff <nama>|<negara>|<likes>|<template 1-9>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakeprofff", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeprofff.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "fakeprofff",
    alias: ["fakeprof", "fakeprofile", "fprof"],
    category: "maker",
    description: "Bikin tasveer Profile palsu ke sath 9 pilihan template (via API Cloud)",
    usage: ".fakeprofff <naam>|<negara>|<likes>|<template 1-9>",
    example: ".fakeprofff Van|Indonesia|99999|3\n.fakeprofff Van -t 5",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  const API_URL = "https://api-cloud.my.id/maker/fakeprofff";
  const VERSION = 1;
  const MIN_TEMPLATE = 1;
  const MAX_TEMPLATE = 9;
  const MAX_NAME = 30;
  const MAX_COUNTRY = 30;
  const MAX_LIKES_DIGITS = 12;
  const DEFAULT_COUNTRY = "Indonesia";
  const DEFAULT_LIKES = "99999";
  const REQUEST_TIMEOUT = 60000;
  
  function usage(prefix, command) {
    return (
      `*ꜰᴀᴋᴇ ᴘʀᴏꜰɪʟᴇ*\n\n` +
      `> Bikin tasveer profil palsu ke sath ${MAX_TEMPLATE} pilihan template\n\n` +
      `\`${prefix}${command} <naam>\`\n` +
      `\`${prefix}${command} <naam>|<negara>|<likes>|<template>\`\n` +
      `\`${prefix}${command} <naam> -t <template>\`\n\n` +
      `> Template: ${MIN_TEMPLATE} sampai ${MAX_TEMPLATE} (default 1)\n` +
      `> Negara default: ${DEFAULT_COUNTRY}\n` +
      `> Likes default: ${DEFAULT_LIKES}\n` +
      `> Naam khali memakai naam aap\n\n` +
      `Contoh:\n` +
      `\`${prefix}${command} Van|Indonesia|99999|3\`\n` +
      `\`${prefix}${command} Van -t 5\``
    );
  }
  
  // "-t 5", "-t5", "--template 5", "--template=5" sakta hai diletakkan di mana saja
  function extractTemplateFlag(input) {
    let flag = null;
    const rest = input.replace(
      /(?:^|\s)(?:--template|-t)\s*=?\s*(\d+)(?=\s|$)/i,
      (_, n) => {
        flag = Number(n);
        return " ";
      }
    );
    return { flag, rest: rest.trim() };
  }
  
  function clean(text, max) {
    return [...String(text || "").replace(/\s+/g, " ").trim()].slice(0, max).join("");
  }
  
  // Tabdeel karein respons "nateeja" (data URI base64, ya link biasa) menjadi Buffer
  async function resultToBuffer(raw) {
    if (typeof raw !== "string" || !raw) throw new Error("Format respons API nahi dikenali");
  
    const dataUri = raw.match(/^data:image\/[\w.+-]+;base64,(.+)$/s);
    if (dataUri) {
      const buffer = Buffer.from(dataUri[1], "base64");
      if (!buffer.length) throw new Error("Tasveer khali");
      return buffer;
    }
  
    if (/^https?:\/\//i.test(raw)) {
      const dl = await axios.get(raw, { responseType: "arraybuffer", timeout: REQUEST_TIMEOUT });
      return Buffer.from(dl.data);
    }
    throw new Error("Format respons API nahi dikenali");
  }
  
  async function handler(m, { sock }) {
    const input = String(m.text || "").trim();
    if (!input) return m.reply(usage(m.prefix, m.command));
  
    const { flag, rest } = extractTemplateFlag(input);
    // flag -t / --template jo nilainya nahi hai number
    if (/(?:^|\s)(?:--template|-t)(?=\s|=|$)/i.test(rest)) {
      return m.reply(`Template ghalat hai. Chunein number ${MIN_TEMPLATE} sampai ${MAX_TEMPLATE}.`);
    }
    const [rawName, rawCountry, rawLikes, rawTemplate] = rest.split("|").map((s) => (s || "").trim());
  
    const name = clean(rawName || m.pushName, MAX_NAME);
    const country = clean(rawCountry, MAX_COUNTRY) || DEFAULT_COUNTRY;
    const likes = String(rawLikes || "").replace(/\D/g, "") || DEFAULT_LIKES;
  
    const templateInput = rawTemplate || (flag !== null ? String(flag) : "1");
    const template = Number(templateInput);
  
    if (!name) return m.reply(usage(m.prefix, m.command));
    if (!Number.isInteger(template) || template < MIN_TEMPLATE || template > MAX_TEMPLATE) {
      return m.reply(`Template ghalat hai. Chunein number ${MIN_TEMPLATE} sampai ${MAX_TEMPLATE}.`);
    }
    if (likes.length > MAX_LIKES_DIGITS) {
      return m.reply(`Likes terlalu besar. Maksimal ${MAX_LIKES_DIGITS} digit.`);
    }
  
    try {
      const res = await axios.get(API_URL, {
        params: { name, version: VERSION, template, country, likes },
        timeout: REQUEST_TIMEOUT,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        validateStatus: () => true,
      });
  
      const data = res.data;
      if (res.status !== 200 || !data || data.status !== true) {
        const err = new Error((data && data.error) || `HTTP ${res.status}`);
        err.httpStatus = res.status;
        throw err;
      }
  
      const image = await resultToBuffer(data.result);
      const total = Number(data.totalTemplates) || MAX_TEMPLATE;
  
      await sock.sendMessage(
        m.chat,
        {
          image,
          caption:
            `*ꜰᴀᴋᴇ ᴘʀᴏꜰɪʟᴇ*\n\n` +
            `> Naam: ${name}\n` +
            `> Negara: ${country}\n` +
            `> Likes: ${likes}\n` +
            `> Template: ${template}/${total}`,
        },
        { quoted: m }
      );
    } catch (error) {
      console.log("[fakeprofff error]", error.message);
  
      // 400 = input ghalat, pesannya aman ditampilkan apa adanya
      if (error.httpStatus === 400) return m.reply(`Input ghalat hai: ${error.message}`);
      if (error.httpStatus === 429) return m.reply("Layanan ho raha bhara hua ya kena limit. Baad mein dobara koshish karein.");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
