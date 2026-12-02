// cr: Abdul MD
// ───────── iqc2 ─────────
// Plugin canvas: iqc2 (satu command)

import axios from 'axios'
import fs from 'fs'
import https from 'https'
import http from 'http'
import FormData from 'form-data'
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { te, wrapPlugin, mergePlugins } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ── iqc2 ──
const _iqc2 = (() => {
const pluginConfig = {
    name: "iqc2",
    alias: [],
    category: "canvas",
    description: "Bana raha Fake Quote iOS style ke sath maloomat baterai aur provider.",
    usage: ".iqc2 [text/reply]",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
};

async function handler(m, { sock, text }) {
    try {
        const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");

        if (!targetText) {
            return m.reply(
                `Halo *${m.pushName}*, sepertinya aap abhi nahi memasukkan teksnya.\n\n` +
                `Meherbani kar ke istemal karein command ke sath format:\n` +
                `- .iqc2 <text aap>\n` +
                `- Ya reply karein (reply) paigham shakhs lain ke sath .iqc2`
            );
        }

        await m.react('🕕');

        const providers = ["INDOSAT", "TELKOMSEL", "XL", "TRI", "SMARTFREN", "WIFI"];
        const randomProvider = providers[Math.floor(Math.random() * providers.length)];

        const now = new Date();
        const jam = now.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).replace('.', ':');

        const randomBaterai = Math.floor(Math.random() * (100 - 10 + 1)) + 10; // 10-100

        const apiUrl = `https://api.nexray.eu.cc/maker/v1/iqc?text=${encodeURIComponent(targetText)}&provider=${encodeURIComponent(randomProvider)}&jam=${encodeURIComponent(jam)}&baterai=${randomBaterai}`;

        await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });

        await m.react('✅');
    } catch (error) {
        console.error("[IQC2 Plugin Error]", error);
        await m.react('❌');
        m.reply(`Maaf *${m.pushName}*, koi error aa gaya hai waqt mencoba bana raha tasveer quote. Meherbani kar ke dobara koshish karein beberapa waqt.`);
    }
}

  return wrapPlugin(pluginConfig, handler)
})()

const __plugin = mergePlugins(
    'canvas',
    _iqc2
)

// satu command = naam file; command purana jadi sub-command
__plugin.limit = true
export default oneCommand(__plugin, 'iqc2')
