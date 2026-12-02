// cr: Abdul MD
// Command custom per group, banaya gaya admin.
//
//   .addlistgc <naam> <text>        text saja     (text boleh beberapa baris)
//   .addlistgc <naam> <text>        + bhejein / reply FOTO  -> foto ke sath text sebagai caption
//   .addlistgc <naam>               + reply paigham text    -> isi diambil se paigham jo di-reply
//   .dellistgc <naam>               delete karein command
//   .listgc                         list command custom group ye (sab member sakta hai dekhein)
//
// Misaal: .addlistgc qawaneen Dilarang spam & promosi!   -> member ketik .qawaneen, bot membalas text wo
// Naam command jo ho chuka istemal hota hai feature bot nahi sakta hai istemal hota hai. Bana raha naam jo sama = menimpa.
import { pickImage } from '../../lib/core/file.js'
import {
    NAME_RE, MAX_ENTRIES, MAX_TEXT, MAX_IMAGE,
    normName, isBuiltinCommand, getList, setEntry, delEntry, writeImage
} from '../../lib/group/sosial.js'

let handler = async (m, { sock, jid, text = '', command, prefix, reply, example, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const list = getList(jid)
    const names = Object.keys(list).sort()

    // ───── .listgc ─────
    if (command === 'listgc') {
        if (!names.length) {
            return reply(`Abhi nahi maujood hai command custom di group ye.\n\nAdmin sakta hai membuatnya:\n*${p}addlistgc qawaneen Text qawaneen group*`)
        }
        const rows = names.map((n, i) => `${i + 1}. *${p}${n}*${list[n].image ? ' 📷' : ''}`)
        return reply(`📋 *COMMAND CUSTOM Group* (${names.length})\n\n${rows.join('\n')}\n\n_📷 = maujood hai foto_`)
    }

    // add / del sirf admin group (ya owner bot)
    if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Fitur ini khusus admin grup.')

    // ───── .dellistgc ─────
    if (command === 'dellistgc') {
        const name = normName(text.split(/\s+/)[0])
        if (!name) {
            return example(`rules${names.length ? `\n\nYang ada: ${names.join(', ')}` : ''}`)
        }
        if (!delEntry(jid, name)) return reply(`Command *${p}${name}* nahi maujood hai di group ye. Check karein daftarnya ke sath *${p}listgc*.`)
        return reply(`🗑️ Command *${p}${name}* delete kiya gaya.`)
    }

    // ───── .addlistgc ─────
    const match = /^(\S+)\s*([\s\S]*)$/.exec(text.trim())
    if (!match) return example('rules Dilarang spam & promosi!   (boleh kirim / reply foto)')

    const name = normName(match[1])
    let body = (match[2] || '').trim()

    if (!NAME_RE.test(name)) {
        return reply('Naam command sirf boleh huruf, number, _ aur - (maksimal 30 karakter). Misaal: *qawaneen*, *info-group*')
    }
    if (isBuiltinCommand(name)) {
        return reply(`Naam *${name}* ho chuka istemal hota hai feature bot. Istemal karein naam lain, mis. *${name}grup*.`)
    }

    // text: se command, agar khali ambil se paigham text jo di-reply
    if (!body && m.quoted) body = String(m.quoted.text || m.quoted.body || '').trim()

    // foto: bheja gaya bersama command (caption) ya paigham foto jo di-reply
    const img = pickImage(m)
    if (!body && !img) {
        return example('rules Dilarang spam & promosi!   (boleh kirim / reply foto)')
    }
    if (body.length > MAX_TEXT) return reply(`Text terlalu panjang (${body.length} karakter, maksimal ${MAX_TEXT}).`)
    if (!list[name] && names.length >= MAX_ENTRIES) {
        return reply(`Limit command custom per group ${MAX_ENTRIES}. Delete karein jo nahi terpakai ke sath *${p}dellistgc <naam>*.`)
    }

    let imagePath = null
    if (img) {
        let buffer
        try { buffer = await img.download() } catch (e) { console.error('[addlistgc] download karein foto nakaam:', e?.message || e) }
        if (!buffer?.length) return reply('Foto nakaam diunduh, koshish karein bhejein ulang.')
        if (buffer.length > MAX_IMAGE) return reply(`Foto terlalu besar (maksimal ${Math.round(MAX_IMAGE / 1024 / 1024)} MB).`)
        try { imagePath = writeImage(jid, name, buffer, img.mime) } catch (e) {
            console.error('[addlistgc] save karein foto nakaam:', e?.message || e)
            return reply('Foto nakaam disimpan di server.')
        }
    }

    const { created } = setEntry(jid, name, { text: body, image: imagePath, by: m.sender })
    return reply(
        `✅ Command *${p}${name}* ${created ? 'dibuat' : 'diperbarui (isi lama diganti)'}.\n` +
        `Isi: ${imagePath ? 'foto + teks' : 'teks'}\n\n` +
        `Koshish karein ketik *${p}${name}*`
    )
}

handler.help = ['listgc', 'addlistgc <nama> <teks>', 'dellistgc <nama>']
handler.tags = ['group']
handler.command = ['addlistgc', 'dellistgc']
handler.group = true

export default handler
