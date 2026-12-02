// cr: Abdul MD
// ───────── iqc ─────────
// Plugin canvas: iqc (satu command)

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

// ── iqc ──
const _iqc = (() => {
const pluginConfig = {
    name: "iqc",
    alias: [],
    category: "canvas",
    description: "Bana raha Fake Quote iOS style secara instan.",
    usage: ".iqc [text/reply]",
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
            let help = `💬 *Feature FAKE QUOTE iOS*\n\n`
            help += `Feature ye istemal hota hai ke liye bana raha tasveer quote elegan bergaya iOS ke sath bohat tez.\n\n`
            help += `*Cara Penggunaan:*\n`
            help += `- Ketik *${m.prefix}iqc <text aap>*\n`
            help += `- Ya aap sakta hai membalas (reply) paigham text shakhs lain ke sath command *${m.prefix}iqc*\n\n`
            help += `_Pesan tersebut akan khud-ba-khud tabdeel kiya gaya menjadi quote keren!_`
            return m.reply(help)
        }

        await m.react('🕕');

        const apiUrl = `https://my.izuka-api.xyz/api/canvas/iqc?text=${encodeURIComponent(targetText)}`

        await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });

        await m.react('✅');
    } catch (error) {
        console.error("[IQC Plugin Error]", error)
        await m.react('❌')
        m.reply(`Maaf, koi error aa gaya hai waqt mencoba bana raha tasveer quote. Meherbani kar ke dobara koshish karein beberapa waqt.`)
    }
}

  return wrapPlugin(pluginConfig, handler)
})()

const __plugin = mergePlugins(
    'canvas',
    _iqc
)

// satu command = naam file; command purana jadi sub-command
__plugin.limit = true
export default oneCommand(__plugin, 'iqc')
