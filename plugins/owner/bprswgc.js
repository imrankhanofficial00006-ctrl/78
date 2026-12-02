// cr: Abdul MD
// owner/bprswgc — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/bprswgc.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "bprswgc",
  "command": [
    "bprswgc",
    "bprgc",
    "bprgrup"
  ],
  "category": "owner",
  "desc": "BPR status Group (swgc) ke satu Group: tiap member menerima status berisi Photo profilnya sendiri",
  "usage": ".bprswgc [pesan]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/bprswgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bprswgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const baileys = __hmNs(require("@whiskeysockets/baileys"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { sendBatchPrivateRelay } = require("../../lib/ext/src/spr/sbpr.js");
  
  const pluginConfig = {
    name: "bprswgc",
    alias: ["bprgc", "bprgrup"],
    category: "owner",
    description: "BPR status group (swgc) ke SATU group: tiap member menerima status berisi Photo profilnya sendiri",
    usage: ".bprswgc [paigham]",
    example: ".bprswgc Halo @user, cek DM ya",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const DEFAULT_CAPTION = "Ini adalah foto profil kamu 📸";
  const IMG_TIMEOUT = 15000;
  const MAX_IMG = 3 * 1024 * 1024;
  const CONCURRENCY = 5;
  
  async function downloadImage(url) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(IMG_TIMEOUT) });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return buf.length && buf.length <= MAX_IMG ? buf : null;
    } catch {
      return null;
    }
  }
  
  // Struktur status group sama persis ke sath plugin swgcv3:
  // { groupStatusMessageV2: { paigham: { <tipe>Paigham: {..., contextInfo: {isGroupStatus...}} } } }
  function statusContext(sourceType, pn) {
    return {
      isGroupStatus: true,
      statusSourceType: sourceType, // 0 = tasveer, 4 = text
      featureEligibilities: { canBeReshared: true, canBeSentToParticipants: true },
      statusAttributions: [{ type: 10 }],
      statusAudienceMetadata: { audienceType: 0 },
      ...(pn ? { mentionedJid: [pn] } : {}),
    };
  }
  
  async function buildStatusImage(sock, buf, caption, pn) {
    const media = await baileys.prepareWAMessageMedia({ image: buf }, { upload: sock.waUploadToServer });
    if (!media?.imageMessage) throw new Error("nakaam upload tasveer");
    return {
      groupStatusMessageV2: {
        message: { imageMessage: { ...media.imageMessage, caption, contextInfo: statusContext(0, pn) } },
      },
    };
  }
  
  function buildStatusText(text, pn) {
    return {
      groupStatusMessageV2: {
        message: { extendedTextMessage: { text, contextInfo: statusContext(4, pn) } },
      },
    };
  }
  
  async function runPool(items, limit, worker) {
    let i = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        await worker(items[idx], idx);
      }
    });
    await Promise.all(runners);
  }
  
  const phoneOf = (jid) => String(jid || "").split("@")[0].split(":")[0].replace(/[^0-9]/g, "");
  
  async function resolveParticipantPn(sock, p) {
    if (!p) return null;
    for (const c of [p.phoneNumber, p.id]) {
      if (c && !String(c).includes("@lid")) {
        const ph = phoneOf(c);
        if (ph.length >= 8) return ph + "@s.whatsapp.net";
      }
    }
    try {
      const pn = await sock.signalRepository?.lidMapping?.getPNForLID(p.id);
      if (pn && !String(pn).includes("@lid")) {
        const ph = phoneOf(pn);
        if (ph.length >= 8) return ph + "@s.whatsapp.net";
      }
    } catch {}
    return null;
  }
  
  async function handler(m, { sock }) {
    try {
      let raw = String(m.text || "").trim();
  
      // Group tujuan: group tempat command istemal hota hai, ya JID group di awal paigham (sakta hai se chat pribadi)
      let groupJid = m.isGroup ? m.chat : null;
      const first = raw.split(/\s+/)[0] || "";
      if (first.endsWith("@g.us")) {
        groupJid = first;
        raw = raw.slice(first.length).trim();
      }
  
      // Default: status group (swgc). Add karein "-i" di awal paigham ke liye tasveer biasa (seperti .bpr all).
      let useStatus = true;
      if (/^(-i|--image)(\s|$)/i.test(raw)) {
        useStatus = false;
        raw = raw.replace(/^(-i|--image)\s*/i, "").trim();
      }
  
      if (!groupJid) {
        return m.reply("Istemal karein di mein group, ya se chat pribadi: .bprswgc <id_grup@g.us> <paigham>");
      }
      if (raw === "help") {
        return m.reply(
          `*BPR Satu Group*\n\n` +
          `Bhejein status group (swgc) berisi foto profil tiap member, sirf terlihat oleh dia sendiri + tag (member lain dekhein placeholder).\n\n` +
          `.bprswgc (status group: pp + text "ye pp aap")\n` +
          `.bprswgc <paigham> (status group: pp + caption)\n` +
          `.bprswgc -i <paigham> (tasveer biasa, nahi hai status)\n` +
          `   tulis @user agar chahte hain menyisipkan tag member\n` +
          `.bprswgc <id_grup@g.us> <paigham> (se chat pribadi)`
        );
      }
  
      m.react?.("🕕");
  
      const meta = await sock.groupMetadata(groupJid);
      const selfId = sock?.authState?.creds?.me?.id || sock?.user?.id;
      const selfLid = sock?.authState?.creds?.me?.lid;
  
      const members = [];
      for (const p of meta.participants || []) {
        if (p.id === selfId || p.id === selfLid) continue;
        const pn = await resolveParticipantPn(sock, p);
        if (pn) members.push({ p, pn });
      }
  
      const targets = [];
      let noPp = 0;
      let errLogged = false;
  
      await runPool(members, CONCURRENCY, async ({ p, pn }) => {
        const tag = "@" + phoneOf(pn);
        // Baghair number di caption. Default: text "ye pp aap". Tag sirf muncul agar aap tulis @user sendiri.
        const hasTag = /@user/i.test(raw);
        const caption = !raw ? DEFAULT_CAPTION : hasTag ? raw.replace(/@user/gi, tag) : raw;
        const mentionPn = hasTag ? pn : null;
  
        // Ambil pp; agar nahi maujood hai istemal karein avatar random (sama seperti .bpr all)
        let url = null;
        try { url = await sock.profilePictureUrl(pn, "image"); } catch {}
        const usedFallback = !url;
        if (!url) url = `https://picsum.photos/seed/${phoneOf(pn)}/400/400`;
        if (usedFallback) noPp++;
  
        let message = null;
        try {
          const buf = await downloadImage(url);
          if (buf) {
            if (useStatus) {
              message = await buildStatusImage(sock, buf, caption, mentionPn);
            } else if (sock.waUploadToServer) {
              const media = await baileys.prepareWAMessageMedia({ image: buf }, { upload: sock.waUploadToServer });
              if (media?.imageMessage) {
                message = { imageMessage: { ...media.imageMessage, caption, ...(mentionPn ? { contextInfo: { mentionedJid: [mentionPn] } } : {}) } };
              }
            }
          }
        } catch (e) {
          if (!errLogged) { errLogged = true; console.error("[BPRSWGC] nakaam siapkan paigham:", e.message); }
        }
  
        // Nakaam siapkan tasveer: bhejein text saja agar maujood hai paigham
        if (!message && raw) {
          message = useStatus
            ? buildStatusText(caption, mentionPn)
            : { extendedTextMessage: { text: caption, ...(mentionPn ? { contextInfo: { mentionedJid: [mentionPn] } } : {}) } };
        }
  
        if (message) targets.push({ target: p.id, message });
      });
  
      if (!targets.length) {
        m.react?.("❌");
        return m.reply("Nahi maujood hai member jo sakta hai dikirimi (nakaam siapkan tasveer / nahi sakta hai di-resolve). Check karein log konsol.");
      }
  
      await sendBatchPrivateRelay(sock, groupJid, targets, {
        msgForOthers: global.fakeMsgPlaceholder || "pesan rahasia",
        // Penanda status group, sama seperti relayMessage di swgcv3
        ...(useStatus ? { additionalNodes: [{ tag: "meta", attrs: { is_group_status: "true" } }] } : {}),
      });
  
      m.react?.("✅");
      if (noPp) await m.reply(`ℹ️ ${noPp} member baghair foto profil, dikirimi avatar random.`);
    } catch (err) {
      console.error("[BPRSWGC] Error:", err.message);
      m.react?.("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
