// cr: Abdul MD
/**
 * ✧ lib/underDev.js
 * ✧ Dipanggil dari handler.js pas plugin yang lagi ditandain otak-atik
 *   kena akses dari user biasa (bukan owner).
 *
 * SENGAJA gak nampilin nama file plugin ke user biasa — itu cuma
 * boleh keliatan sama owner lewat command .otakatik. Di sini cukup
 * kasih tau kalau fiturnya lagi digarap Tim Haimiya™.
 */

async function underDev(m) {
    await m.react('🚧')

    return m.reply(
        `🚧 *ғɪᴛᴜʀ ᴍᴀsɪʜ ᴅᴀʟᴀᴍ ᴏᴛᴀᴋ-ᴀᴛɪᴋ* 🎤\n\n` +
        `╭┈┈⬡「 🔧 sᴛᴀᴛᴜs ᴘʟᴜɢɪɴ 」\n` +
        `┃ Feature ye abhi bhi digarap\n` +
        `┃ sama Tim Haimiya™ di\n` +
        `┃ belakang layar~\n` +
        `┃ Abhi nahi stabil, jadi ke liye\n` +
        `┃ sementara abhi nahi sakta hai istemal hota hai\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Sabar yaa, Tim Haimiya™ dobara\n` +
        `> latihan biar next take\n` +
        `> makin oke~ ⭐`
    )
}

module.exports = underDev