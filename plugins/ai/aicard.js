// cr: Abdul MD
// ai/aicard — satu file: metadata + kode feature (gabungan se engine8/plugins/ai/aicard.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "aicard",
  "command": [
    "aicard",
    "aiportfolio",
    "a2ui",
    "cardai"
  ],
  "category": "ai",
  "desc": "Bikin kartu interaktif (a2ui widget) automatic pakai Gemini AI se deskripsi singkat",
  "usage": ".aicard <deskripsi diri/topik>\n(bisa reply/kirim gambar buat foto profil)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/aicard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aicard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { downloadMediaMessage } = require("@whiskeysockets/baileys");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.e8.js");
  const { A2UI, sendA2UIWidget } = require("../../lib/ext/src/lib/haimiya-ui.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "aicard",
    alias: ["aiportfolio", "a2ui", "cardai"],
    category: "ai",
    description: "Bikin kartu interaktif (a2ui widget) automatic istemal karein Gemini AI se tafseel singkat",
    usage: ".aicard <deskripsi diri/topik>\n(bisa reply/kirim gambar buat foto profil)",
    example: ".aicard Panda raksasa pecinta bambu dan tidur siang",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 3,
    isEnabled: true,
  };
  
  const DEFAULT_IMAGE_URL = "https://files.catbox.moe/ms64an.jpeg";
  
  const API_BASE = "https://api.theresav.eu/api/ai/gemini";
  const API_KEY = "TayRooAPIkey";
  
  async function askGemini(message) {
    const url = new URL(API_BASE);
    url.searchParams.set("prompt", message);
  
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { "x-apikey": API_KEY },
    });
  
    if (!res.ok) {
      throw new Error(`Gemini API error: ${res.status} ${res.statusText}`);
    }
  
    const data = await res.json();
    return data.result ?? data.message ?? data.text ?? "";
  }
  
  function extractJson(text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end < start) return null;
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  
  async function generateCardContent(topic) {
    const fallback = {
      title: topic.length > 40 ? topic.slice(0, 40) + "..." : topic,
      tagline: topic,
      aboutTitle: "Tentang",
      aboutContent: topic,
      skillsText: "Info: " + topic,
      projects: [
        { title: "Highlight 1", description: topic },
        { title: "Highlight 2", description: topic },
        { title: "Highlight 3", description: topic },
      ],
      footerText: "Dibuat otomatis",
    };
  
    try {
      const prompt =
        `Aap hai generator konten kartu profil interaktif ke liye WhatsApp bot. ` +
        `Berdasarkan topik/tafseel neeche diye gaye, banayein konten kartu mein Bahasa Indonesia ` +
        `jo santai, singkat, aur menarik. Reply karein Sirf ke sath satu objek JSON valid, ` +
        `Baghair markdown code fence, Baghair text lain di luar objek JSON, ke sath struktur ` +
        `persis seperti ye:\n\n` +
        `{\n` +
        `  "title": "unwan bunyadi kartu, maks 6 kata",\n` +
        `  "tagline": "satu kalimat tafseel singkat, maks 20 kata",\n` +
        `  "aboutTitle": "unwan section (misal: Tentang Main)",\n` +
        `  "aboutContent": "paragraf tentang topik ye, maks 40 kata",\n` +
        `  "skillsText": "list 4-6 keahlian/ciri khas dipisah tanda • mein satu baris",\n` +
        `  "projects": [\n` +
        `    { "title": "unwan highlight 1, maks 4 kata", "description": "tafseel singkat, maks 20 kata" },\n` +
        `    { "title": "unwan highlight 2, maks 4 kata", "description": "tafseel singkat, maks 20 kata" },\n` +
        `    { "title": "unwan highlight 3, maks 4 kata", "description": "tafseel singkat, maks 20 kata" }\n` +
        `  ],\n` +
        `  "footerText": "satu baris status/info penutup, maks 15 kata"\n` +
        `}\n\n` +
        `Topik: ${topic}`;
  
      const rawText = await askGemini(prompt);
      if (!rawText) return fallback;
  
      const parsed = extractJson(rawText);
      if (!parsed?.title || !Array.isArray(parsed?.projects)) return fallback;
  
      return {
        title: parsed.title || fallback.title,
        tagline: parsed.tagline || fallback.tagline,
        aboutTitle: parsed.aboutTitle || fallback.aboutTitle,
        aboutContent: parsed.aboutContent || fallback.aboutContent,
        skillsText: parsed.skillsText || fallback.skillsText,
        projects: (parsed.projects.length ? parsed.projects : fallback.projects).slice(0, 3),
        footerText: parsed.footerText || fallback.footerText,
      };
    } catch (e) {
      return fallback;
    }
  }
  
  function buildWidget(content, imageUrl) {
    const ui = new A2UI();
  
    const header = ui.text(content.title, { variant: "h1" });
    const profileImage = ui.image(imageUrl, { variant: "header", fit: "none" });
    const profileText = ui.text(content.tagline, { variant: "body" });
    const profileSection = ui.column([profileImage, profileText]);
  
    const aboutTitle = ui.text(content.aboutTitle, { variant: "h2" });
    const aboutContent = ui.text(content.aboutContent, { variant: "body" });
    const aboutSection = ui.column([aboutTitle, aboutContent]);
  
    const skills = ui.text(content.skillsText, { variant: "caption" });
  
    const projectsTitle = ui.text("Highlight", { variant: "h2" });
    const projectIds = content.projects.map((proj) => {
      const title = ui.text(proj.title, { variant: "h3" });
      const desc = ui.text(proj.description, { variant: "body" });
      const body = ui.column([title, desc]);
      return ui.card(body);
    });
    const projectsSection = ui.column([projectsTitle, ...projectIds]);
  
    const contact = ui.text(content.footerText, { variant: "caption" });
  
    ui.root([header, profileSection, aboutSection, skills, projectsSection, contact]);
  
    return ui;
  }
  
  async function handler(m, { sock }) {
    const topic = m.args.join(" ");
    if (!topic) {
      return m.reply(
        `🪄 *AI Card*\n\n` +
          `> Bikin kartu interaktif automatic istemal karein AI\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}aicard <tafseel diri/topik>*\n` +
          `> Sakta hai reply/bhejein tasveer banayein istemal hota hai sebagai foto profil kartu\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}aicard Panda raksasa pecinta bambu aur tidur siang*`
      );
    }
  
    await m.react("🕕");
  
    try {
      
      let imageUrl = DEFAULT_IMAGE_URL;
      let imageMsg = null;
      if (m.quoted?.message?.imageMessage) imageMsg = { key: m.quoted.key, message: m.quoted.message };
      else if (m.message?.imageMessage) imageMsg = { key: m.key, message: m.message };
  
      if (imageMsg) {
        try {
          const buffer = await downloadMediaMessage(imageMsg, "buffer", {});
          const uploadedPath = await uploadImage(buffer, "aicard.jpg");
          if (uploadedPath) imageUrl = uploadedPath;
        } catch {
          
        }
      }
  
      const content = await generateCardContent(topic);
      const ui = buildWidget(content, imageUrl);
  
      const bodyLines = [content.title];
      if (content.tagline && content.tagline.trim() !== content.title.trim()) {
        bodyLines.push(content.tagline);
      }
  
      await sendA2UIWidget(sock, m.chat, {
        a2ui: ui,
        bodyText: bodyLines.join("\n"),
        footer: `• ${config.botName || "AI Card"}`,
        buttons: [
          {
            params: {
              display_text: "Kunjungi",
              url: config.store?.website || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
              merchant_url: config.store?.website || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            },
          },
          {
            params: {
              display_text: "Channel",
              url: config.channel?.link || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
              merchant_url: config.channel?.link || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            },
          },
        ],
        expiration: 7776000,
      });
  
      await m.react("✅");
    } catch (e) {
      console.error(e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
