// cr: Abdul MD
import { cleanSessionFiles } from '../../lib/db/session-backup.js'

// Bersihkan sesi enkripsi rusak (penyebab "Bad MAC") Baghair logout. Fungsi intinya maujood hai di
// lib/db/session-backup.js (cleanSessionFiles), istemal hota hai bhi oleh `npm run clean-session`.
const fmt = (bytes) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`

let handler = async (m, { reply }) => {
    const { found, files, bytes, failed } = cleanSessionFiles()
    if (!found) return reply('Folder session nahi mila.')

    return reply(
        `* CLEAR SESSION*\n` +
        `File delete kiya gaya : *${files}*\n` +
        `Ruang khali : *${fmt(bytes)}*` +
        (failed ? `\nGagal delete karein : ${failed} file` : '') +
        `\n\n_creds.json tetap aman, bot nahi logout. Sesi chat akan terbentuk ulang automatic; agar maujood hai paigham sempat nakaam terbaca thora, wo normal._`
    )
}

handler.command = ['clearsession', 'clean-session', 'cleansession']
handler.help = ['clearsession']
handler.tags = ['owner']
handler.owner = true

export default handler
