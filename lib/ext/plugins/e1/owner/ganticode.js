// cr: Abdul MD
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const { hotReloadPlugin } = require("../../../src/lib/plugins.js")

const pendingConfirm = new Map()

const pluginConfig = {
    name: 'ganticode',
    alias: ['replaceplugin', 'updateplugin', 'gantiplugin', 'gc'],
    category: 'owner',
    description: 'Badlein code plugin jo ho chuka maujood hai',
    usage: '.ganticode [namafile] [folder]',
    example: '.ganticode ping main',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const AI = {
    ok:      (msg) => `✨ *${msg}*\n\n> Ai seneng sakta hai bantu aap~ 💖`,
    err:     (msg) => `💔 *Aduh~ Maujood hai jo ghalat nih!*\n\n> ${msg}\n\n> Mat nyerah ya, Ai tetap di sini banayein bantu aap! ✨`,
    warn:    (msg) => `🌸 *Hmm~ Perhatiin dulu ya!*\n\n> ${msg}`,
    loading: ()    => `⏳ *Sabar ya~*\n\n> Ai dobara proses banayein aap! 💫`,
}

function extractPluginInfo(code) {
    const info = { name: null, category: null, commands: [] }

    const nameStr = code.match(/name:\s*['"`]([^'"`]+)['"`]/)
    if (nameStr) {
        info.name = nameStr[1]
        info.commands = [nameStr[1]]
    }

    const nameArr = code.match(/name:\s*\[([^\]]+)\]/)
    if (nameArr) {
        const items = nameArr[1].match(/['"`]([^'"`]+)['"`]/g)
        if (items && items.length > 0) {
            info.commands = items.map(s => s.replace(/['"`]/g, ''))
            info.name = info.commands[0]
        }
    }

    const aliasArr = code.match(/alias:\s*\[([^\]]*)\]/)
    if (aliasArr) {
        const items = aliasArr[1].match(/['"`]([^'"`]+)['"`]/g)
        if (items) {
            info.commands.push(...items.map(s => s.replace(/['"`]/g, '')))
        }
    }

    const categoryMatch = code.match(/category:\s*['"`]([^'"`]+)['"`]/i)
    if (categoryMatch) info.category = categoryMatch[1]

    return info
}

function validateSyntax(code) {
    try {
        new vm.Script(code)
        return { valid: true }
    } catch (e) {
        return { valid: false, error: e.message }
    }
}

function findPluginFile(pluginsDir, name) {
    const folders = fs.readdirSync(pluginsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)

    for (const folder of folders) {
        const folderPath = path.join(pluginsDir, folder)
        const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))

        for (const file of files) {
            const baseName = file.replace('.js', '')
            if (baseName.toLowerCase() === name.toLowerCase()) {
                return { folder, file, path: path.join(folderPath, file) }
            }
        }
    }

    return null
}

function listBackups(pluginName) {
    const backupDir = path.join(process.cwd(), 'backup', 'plugins')
    if (!fs.existsSync(backupDir)) return []

    return fs.readdirSync(backupDir)
        .filter(f => f.startsWith(pluginName + '_') && f.endsWith('.js'))
        .sort()
        .reverse()
}

function restoreBackup(pluginsDir, pluginName, backupFile) {
    const backupPath = path.join(process.cwd(), 'backup', 'plugins', backupFile)
    if (!fs.existsSync(backupPath)) throw new Error(`Backup nahi mila: ${backupFile}`)

    const existing = findPluginFile(pluginsDir, pluginName)
    if (!existing) throw new Error(`Plugin \`${pluginName}\` nahi mila di plugins folder`)

    fs.copyFileSync(backupPath, existing.path)
    return existing.path
}

function buildCommandMap(pluginsDir) {
    const map = {}

    const folders = fs.readdirSync(pluginsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)

    for (const folder of folders) {
        const folderPath = path.join(pluginsDir, folder)
        const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))

        for (const file of files) {
            try {
                const code = fs.readFileSync(path.join(folderPath, file), 'utf-8')
                const info = extractPluginInfo(code)
                for (const cmd of info.commands) {
                    map[cmd.toLowerCase()] = { file, folder }
                }
            } catch {}
        }
    }

    return map
}

function checkConflicts(newCommands, commandMap, skipFile = null) {
    const conflicts = []

    for (const cmd of newCommands) {
        const existing = commandMap[cmd.toLowerCase()]
        if (existing && existing.file !== skipFile) {
            conflicts.push({ cmd, file: existing.file, folder: existing.folder })
        }
    }

    return conflicts
}

async function executeReplace(m, { code, fileName, folderName, extracted }) {
    const pluginsDir = path.join(process.cwd(), 'plugins')

    try {
        // ── Conflict check — selalu jalan, termasuk se jalur yes/no ────────
        const commandMap = buildCommandMap(pluginsDir)
        const skipFile   = `${fileName}.js`
        const conflicts  = checkConflicts(extracted.commands, commandMap, skipFile)

        if (conflicts.length > 0) {
            const lines = conflicts.map(c =>
                `> ⚡ \`${c.cmd}\` → ho chuka istemal hota hai oleh \`${c.file}\` (${c.folder})`
            ).join('\n')
            m.react('❌')
            return m.reply(
                `💔 *Aduh~ Maujood hai command jo bentrok nih!*\n\n` +
                `${lines}\n\n` +
                `> Command di atas ho chuka istemal hota hai plugin lain, jadi gak sakta hai dipasang bareng ya~ ✨\n` +
                `> Badlein dulu naam command/alias-nya, terus upload ulang. Ai gak chahte hain sampe maujood hai plugin jo ketubruk! 🌸`
            )
        }

        const existing = findPluginFile(pluginsDir, fileName)

        let filePath, targetFolder, isNewFile = false
        let backupPath = null, oldSize = 0, oldInfo = null

        if (existing) {
            filePath     = existing.path
            targetFolder = existing.folder
            oldSize      = fs.statSync(filePath).size

            const oldCode = fs.readFileSync(filePath, 'utf-8')
            oldInfo = extractPluginInfo(oldCode)

            const backupDir = path.join(process.cwd(), 'backup', 'plugins')
            if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true })

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
            backupPath = path.join(backupDir, `${fileName}_${timestamp}.js`)
            fs.copyFileSync(filePath, backupPath)

        } else {
            if (!folderName) folderName = 'other'
            folderName   = folderName.toLowerCase().replace(/[^a-z0-9-]/g, '')
            targetFolder = folderName

            const folderPath = path.join(pluginsDir, targetFolder)
            if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true })

            filePath  = path.join(folderPath, `${fileName}.js`)
            isNewFile = true
        }

        let previewText = `🌸✨ *Preview ${isNewFile ? 'Plugin Baru' : 'Perubahan Plugin'}* ✨🌸\n\n`

        previewText +=
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ ᴘʟᴜɢɪɴ* 」\n` +
            `┃ 📝 Naam file: \`${fileName}.js\`\n` +
            `┃ 📁 Folder tujuan: \`${targetFolder}\`\n`

        if (!isNewFile && oldInfo) {
            const oldCmds     = oldInfo.commands.join(', ') || '-'
            const newCmds     = extracted.commands.join(', ') || '-'
            const cmdsChanged = oldCmds !== newCmds

            previewText +=
                `┃ 📦 Ukuran file: \`${oldSize} → ${code.length} bytes\`\n` +
                `┃ ⚡ Command purana: \`${oldCmds}\`\n` +
                `┃ ✨ Command naya: \`${newCmds}\`${cmdsChanged ? ' ⚠️ (berubah!)' : ''}\n`
        } else {
            previewText +=
                `┃ 📊 Ukuran file: \`${code.length} bytes\`\n` +
                `┃ ✨ Command terdaftar: \`${extracted.commands.join(', ') || '-'}\`\n`
        }

        previewText += `┃ ✅ Syntax check: Valid & aman\n`

        fs.writeFileSync(filePath, code)
        const reloadResult = hotReloadPlugin(filePath)

        m.react('✅')

        previewText += `┃ 🔄 Hot reload: ${reloadResult.success ? '✅ Berhasil dimuat ulang' : '⚠️ Tertunda (restart manual mungkin diperlukan)'}\n`

        if (backupPath) {
            const relBackup = path.relative(process.cwd(), backupPath)
            previewText += `┃ 💾 Backup purana: \`${relBackup}\`\n`
        }

        previewText +=
            `╰┈┈⬡\n\n` +
            `> Yeay~ Plugin-nya udah kamyab ${isNewFile ? 'ditambahkan' : 'diganti'} sama Ai! 💖✨\n` +
            `> Plugin langsung on aur siap istemal hota hai baghair restart~\n` +
            `> Agar maujood hai masalah, aap sakta hai restore backup ke sath:\n` +
            `> \`${m.prefix}ganticode restore ${fileName}\``

        return m.reply(previewText)

    } catch (error) {
        m.react('❌')
        return m.reply(AI.err(
            `Process karne mein nakami hui plugin nih~ 😢\n\n` +
            `> Paigham error: \`${error.message}\`\n\n` +
            `> Koshish karein check karein dobara file-nya ya, mungkin maujood hai jo ghalat~`
        ))
    }
}

async function handler(m, { sock }) {
    const args       = m.args
    const pluginsDir = path.join(process.cwd(), 'plugins')

    // ── .ganticode listbackup ─────────────────────────────────────────────────
    if (args[0] === 'listbackup') {
        const pluginName = args[1]
        if (!pluginName) {
            return m.reply(AI.err(
                `Sebutin naam plugin jo chahte hain dilihat backup-nya ya~\n\n` +
                `> Misaal: \`${m.prefix}ganticode listbackup tiktok\`\n` +
                `> Baad mein Ai dikhayein sab versi backup jo tersedia~ 💖`
            ))
        }

        const backups = listBackups(pluginName)
        if (backups.length === 0) {
            return m.reply(AI.warn(
                `Nahi maujood hai backup ke liye plugin \`${pluginName}\` nih~\n\n` +
                `> Backup automatic banaya gaya har kali aap mengganti plugin.\n` +
                `> Jadi agar abhi nahi pernah badlein, ya abhi nahi maujood hai backup-nya~ 🌸`
            ))
        }

        let txt = `🌸 *List Backup ke liye Plugin \`${pluginName}\`:*\n\n`
        backups.forEach((b, i) => {
            const stat = fs.statSync(path.join(process.cwd(), 'backup', 'plugins', b))
            txt += `┃ ${i + 1}. \`${b}\`\n┃    ↳ Ukuran: ${stat.size} bytes\n`
        })
        txt +=
            `\n> 💡 Cara restore:\n` +
            `> \`${m.prefix}ganticode restore ${pluginName} <number>\`\n` +
            `> Misaal: \`${m.prefix}ganticode restore ${pluginName} 1\` ke liye versi terbaru`
        return m.reply(txt)
    }

    // ── .ganticode restore ────────────────────────────────────────────────────
    if (args[0] === 'restore') {
        const pluginName = args[1]
        if (!pluginName) {
            return m.reply(AI.err(
                `Sebutin naam plugin jo chahte hain di-restore ya~\n\n` +
                `> Misaal: \`${m.prefix}ganticode restore tiktok\`\n` +
                `> Ya chunein backup tertentu: \`${m.prefix}ganticode restore tiktok 2\``
            ))
        }

        const backups = listBackups(pluginName)
        if (backups.length === 0) {
            return m.reply(AI.warn(
                `Nahi maujood hai backup ke liye plugin \`${pluginName}\` nih~\n\n` +
                `> Check karein dulu list backup ke sath:\n` +
                `> \`${m.prefix}ganticode listbackup ${pluginName}\``
            ))
        }

        const idx = args[2] ? parseInt(args[2]) - 1 : 0
        if (isNaN(idx) || idx < 0 || idx >= backups.length) {
            return m.reply(AI.err(
                `Number backup ghalat hai~\n\n` +
                `> Total backup tersedia: *${backups.length}*\n` +
                `> Number jo sakta hai dipilih: *1 - ${backups.length}*\n\n` +
                `> Koshish karein dobara ke sath number jo sahi ya~ 💖`
            ))
        }

        m.react('🕕')

        try {
            const backupFile   = backups[idx]
            const filePath     = restoreBackup(pluginsDir, pluginName, backupFile)
            const reloadResult = hotReloadPlugin(filePath)

            m.react('✅')
            return m.reply(
                `✨ *Yeay~ Restore Kamyab!* ✨\n\n` +
                `╭┈┈⬡「 💾 *ʀᴇsᴛᴏʀᴇ ɪɴꜰᴏ* 」\n` +
                `┃ 📝 Plugin: \`${pluginName}.js\`\n` +
                `┃ 📦 Diambil se: \`${backupFile}\`\n` +
                `┃ 🔄 Hot reload: ${reloadResult.success ? '✅ Sukses dimuat ulang' : '⚠️ Tertunda, coba restart manual'}\n` +
                `╰┈┈⬡\n\n` +
                `> Ai udah kamyab mengembalikan plugin-nya ke versi purana~ 💖\n` +
                `> Semoga versi ye zyada cocok banayein aap ya! ✨`
            )
        } catch (e) {
            m.react('❌')
            return m.reply(AI.err(
                `Nakaam restore plugin nih~ 😢\n\n` +
                `> Paigham error: \`${e.message}\`\n\n` +
                `> Pastiin naam plugin aur number backup-nya bener ya~`
            ))
        }
    }

    // ── .ganticode (replace/add plugin) ──────────────────────────────────────
    const quoted = m.quoted
    if (!quoted) {
        return m.reply(
            `🌸✨ *ʜᴀɪ~ ɪɴɪ ᴘʟᴜɢɪɴ ɢᴀɴᴛɪᴄᴏᴅᴇ!* ✨🌸\n\n` +
            `> Plugin ye banayein **mengganti ya add kar raha** code plugin langsung se WhatsApp.\n` +
            `> Caranya gampang banget, tinggal reply file/code-nya~ 💖\n\n` +
            `╭┈┈⬡「 📖 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ 🔹 Reply code plugin ke sath caption:\n` +
            `┃    \`${m.prefix}ganticode\` — Auto detect naam file\n` +
            `┃    \`${m.prefix}ganticode namafile\` — Custom naam\n` +
            `┃    \`${m.prefix}ganticode namafile folder\` — Custom naam + folder\n` +
            `┃\n` +
            `┃ 🔹 Dekhein backup plugin:\n` +
            `┃    \`${m.prefix}ganticode listbackup <naam>\`\n` +
            `┃\n` +
            `┃ 🔹 Restore se backup:\n` +
            `┃    \`${m.prefix}ganticode restore <naam> [number]\`\n` +
            `╰┈┈⬡\n\n` +
            `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ ᴘᴇɴᴛɪɴɢ:*\n` +
            `> • Code purana akan di-backup automatic pehle diganti\n` +
            `> • Plugin ke sath command bentrok akan ditolak\n` +
            `> • Kode berbahaya butuh konfirmasi izafi\n\n` +
            `> Yuk bhejein plugin-nya, Ai siap bantu! 💖`
        )
    }

    // ── Download code ─────────────────────────────────────────────────────────
    let code = ''

    if (quoted.isDocument) {
        const docFileName =
            quoted.message?.documentMessage?.fileName ||
            quoted.message?.documentWithCaptionMessage?.message?.documentMessage?.fileName ||
            ''

        if (docFileName && !docFileName.toLowerCase().endsWith('.js')) {
            return m.reply(
                `💔 *File-nya nahi hai .js nih~*\n\n` +
                `> File jo aap bhejein: \`${docFileName}\`\n` +
                `> Ai sirf sakta hai terima file ke sath ekstensi \`.js\` ya~ 🌸\n\n` +
                `> Rename dulu file-nya, terus bhejein ulang ya! 💖`
            )
        }

        try {
            const buf = await quoted.download()
            if (!buf || buf.length === 0) throw new Error('Buffer khali')
            code = buf.toString('utf-8')
        } catch (e) {
            return m.reply(AI.err(
                `Nakaam download file-nya nih~ 😢\n\n` +
                `> Paigham error: \`${e.message}\`\n\n` +
                `> Koshish karein bhejein ulang file-nya ya, mungkin koneksi dobara jelek~`
            ))
        }
    } else if (quoted.isImage || quoted.isVideo || quoted.isAudio || quoted.isSticker) {
        return m.reply(AI.err(
            `Jo di-reply zaroori hai file \`.js\` ya, nahi hai media~ 🌸\n\n` +
            `> Agar aap reply tasveer/video/audio, Ai gak sakta hai baca code-nya.\n` +
            `> Bhejein file code plugin-nya ya! 💖`
        ))
    } else {
        code = quoted.text || quoted.body || ''
    }

    if (!code || code.trim().length < 50) {
        return m.reply(AI.err(
            `Code terlalu pendek ya malah khali deh~ 🤔\n\n` +
            `> Panjang code jo diterima: *${code.trim().length} karakter*\n` +
            `> Minimal code plugin jo valid: *50 karakter*\n\n` +
            `> Pastiin aap bhejein code plugin jo lengkap ya, nahi hai potongan~ 💖`
        ))
    }

    if (code.includes('\x00') || /[\x00-\x08\x0E-\x1F\x7F]/.test(code)) {
        return m.reply(AI.err(
            `File-nya sepertinya binary ya corrupt nih~ 🌸\n\n` +
            `> Ai mendeteksi karakter non-text di mein file.\n` +
            `> Pastiin file-nya sahi-sahi source code JavaScript (nahi hai nateeja compress/encrypt).\n\n` +
            `> Koshish karein bhejein ulang ke sath file .js jo bersih ya! 💖`
        ))
    }

    const missingParts = []
    if (!code.includes('pluginConfig'))   missingParts.push('`pluginConfig`')
    if (!code.includes('module.exports')) missingParts.push('`module.exports`')
    if (!code.includes('handler'))        missingParts.push('`handler`')

    if (missingParts.length > 0) {
        return m.reply(
            `💔 *Aduh~ Struktur plugin-nya kurang lengkap nih!*\n\n` +
            `> Bagian jo nahi mila:\n` +
            `${missingParts.map(p => `> • ${p}`).join('\n')}\n\n` +
            `> Plugin jo valid minimal zaroori hai punya:\n` +
            `> • \`pluginConfig\` — konfigurasi plugin\n` +
            `> • \`handler\` — fungsi bunyadi\n` +
            `> • \`module.exports\` — ekspor module\n\n` +
            `> Lengkapi dulu ya, terus bhejein ulang~ Ai intezar karein! 💖`
        )
    }

    const configMissing = []
    if (!code.match(/name\s*:/))        configMissing.push('`name`')
    if (!code.match(/category\s*:/))    configMissing.push('`category`')
    if (!code.match(/description\s*:/)) configMissing.push('`description`')

    if (configMissing.length > 0) {
        return m.reply(
            `💔 *pluginConfig-nya kurang lengkap nih~*\n\n` +
            `> Field jo abhi nahi maujood hai:\n` +
            `${configMissing.map(c => `> • ${c}`).join('\n')}\n\n` +
            `> Minimal \`pluginConfig\` zaroori hai punya:\n` +
            `> • \`name\` — naam command\n` +
            `> • \`category\` — category plugin\n` +
            `> • \`description\` — tafseel singkat\n\n` +
            `> Tambahin dulu ya~ Ai sayang aap! 💖`
        )
    }

    // ── Syntax check ──────────────────────────────────────────────────────────
    const syntaxCheck = validateSyntax(code)
    if (!syntaxCheck.valid) {
        return m.reply(
            `💔 *Maujood hai syntax error di code-nya nih~*\n\n` +
            `> Paigham error:\n` +
            `> \`${syntaxCheck.error}\`\n\n` +
            `> Perbaiki dulu error di atas, terus bhejein ulang ya~ Ai intezar karein! ✨`
        )
    }

    // ── Extract info ──────────────────────────────────────────────────────────
    const extracted = extractPluginInfo(code)
    let fileName    = args[0] || extracted.name
    let folderName  = args[1] || extracted.category

    if (!fileName) {
        return m.reply(AI.err(
            `Ai gak sakta hai detect naam plugin-nya nih~ 🤔\n\n` +
            `> Pastiin \`pluginConfig.name\` maujood hai di code-nya, ya\n` +
            `> tentukan naam file secara manual:\n` +
            `> \`${m.prefix}ganticode <namafile>\`\n\n` +
            `> Misaal: \`${m.prefix}ganticode menu\``
        ))
    }

    fileName = fileName.toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (!fileName) return m.reply(AI.err(
        `Naam file ghalat hai nih~\n\n` +
        `> Naam file sirf boleh berisi huruf, number, aur tanda minus (-).\n` +
        `> Koshish karein istemal karein naam jo zyada sederhana ya~ 💖`
    ))

    // ── SCAN: Pattern berbahaya → minta konfirmasi ────────────────────────────
    const dangerPatterns = [
        { pattern: /\beval\s*\(/,                      label: 'eval()' },
        { pattern: /\bchild_process\b/,                label: 'child_process' },
        { pattern: /\bexec\s*\(/,                      label: 'exec()' },
        { pattern: /\bspawnSync\s*\(/,                 label: 'spawnSync()' },
        { pattern: /\bprocess\.exit\s*\(/,             label: 'process.exit()' },
        { pattern: /fs\s*\.\s*(unlink|rmdir|rm)\s*\(/, label: 'fs.unlink/rmdir/rm()' },
        { pattern: /require\s*\(\s*['"`]child_process/, label: "require('child_process')" },
        { pattern: /rm\s+-rf/,                         label: 'rm -rf' },
    ]

    const dangers = dangerPatterns.filter(d => d.pattern.test(code)).map(d => d.label)

    if (dangers.length > 0) {
        pendingConfirm.set(m.sender, { code, fileName, folderName, extracted })
        setTimeout(() => pendingConfirm.delete(m.sender), 60_000)

        return m.reply(
            `⚠️ *Wah~ Ai nemu kode yang berbahaya nih!*\n\n` +
            `> Ai mendeteksi pola berikut di dalam plugin:\n` +
            `${dangers.map(d => `> • \`${d}\``).join('\n')}\n\n` +
            `> Pola di atas bisa dipakai untuk hal jahat (hapus file, jalankan perintah sistem, dll).\n` +
            `> Kalau kamu **yakin** ini plugin aman dan kamu percaya, lanjutkan.\n` +
            `> Kalau ragu, lebih baik batalkan ya~ 💖\n\n` +
            `╭┈┈⬡「 ❓ *ᴋᴏɴꜰɪʀᴍᴀsɪ* 」\n` +
            `┃ Balas \`yes\` — aage barhein pasang plugin\n` +
            `┃ Reply karein \`no\`  — batalkan\n` +
            `╰┈┈⬡\n\n` +
            `> ⏱️ Konfirmasi expired mein *60 second* ya~\n` +
            `> Ai intezar karein jawab aap~ ✨`
        )
    }

    m.react('🕕')
    return executeReplace(m, { code, fileName, folderName, extracted })
}

// ── Confirm jawab handler (dipanggil se src/handler.js) ───────────────────
async function confirmAnswerHandler(m, sock) {
    if (!m.body) return false
    if (m.isCommand) return false

    const userId = m.sender
    if (!pendingConfirm.has(userId)) return false

    const text = (m.body || '').trim().toLowerCase()

    if (text === 'yes' || text === 'y') {
        const pending = pendingConfirm.get(userId)
        pendingConfirm.delete(userId)
        m.react('🕕')
        await executeReplace(m, pending)
        return true
    }

    if (text === 'no' || text === 'n') {
        pendingConfirm.delete(userId)
        m.react('❌')
        await m.reply(
            `❌ *ᴘᴇᴍᴀsᴀɴɢᴀɴ ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n` +
            `> Oke~ Plugin nahi jadi dipasang/diganti!\n` +
            `> Agar baad mein berubah pikiran, tinggal bhejein ulang ya~ 💖\n` +
            `> Ai selalu di sini banayein bantu aap! ✨`
        )
        return true
    }

    await m.reply(
        `⏳ *Ai abhi bhi nunggu konfirmasi aap nih~*\n\n` +
        `> Reply karein \`yes\` ke liye aage barhein memasang plugin\n` +
        `> Reply karein \`no\` ke liye membatalkan\n\n` +
        `> ⏱️ Konfirmasi akan expired mein 60 second ya~\n` +
        `> Mat kelamaan mikirnya~ 💖`
    )
    return true
}

module.exports = {
    config: pluginConfig,
    handler,
    confirmAnswerHandler
}