// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const {
    loadJPM,
    addJob,
    getJob,
    deleteJob,
    deleteAllJobs,
    setEnabled,
    setRunning,
    setTarget,
    setJPMInterval,
    addTargetGroup,
    delTargetGroup
} = require('../../library/jpm')
const { startJPMScheduler, sendJPMJob } = require('../../library/jpmScheduler')
const { parseDurationToken, humanizeMs } = require('../../library/jpmUtils')

function targetLabel(target) {
    return Array.isArray(target) ? `${target.length} group dipilih` : 'Semua Grup'
}

function statusLabel(db) {
    if (!db.enabled) return 'NONAKTIF'
    return db.running ? 'AKTIF' : 'TERPASANG (dijeda)'
}

async function sendTargetPicker(KUREZA, m, pfx) {
    let allGroups
    try {
        allGroups = await KUREZA.groupFetchAllParticipating()
    } catch (e) {
        return KUREZA.sendMessage(m.chat, { text: 'Nakaam mengambil list group.' }, { quoted: m })
    }

    const groupList = Object.values(allGroups || {})
    if (groupList.length === 0) {
        return KUREZA.sendMessage(m.chat, { text: 'Bot abhi nahi tergabung di group manapun.' }, { quoted: m })
    }

    const db = loadJPM()
    const currentTarget = Array.isArray(db.target) ? db.target : []

    const groupRows = groupList.map((g) => {
        const isSelected = currentTarget.includes(g.id)
        return {
            title: `${isSelected ? '[v]' : '[ ]'} ${g.subject}`,
            id: `${pfx}autojpm target ${isSelected ? 'del' : 'add'} ${g.id}`
        }
    })

    const sections = []
    const chunkSize = 10
    for (let i = 0; i < groupRows.length; i += chunkSize) {
        sections.push({
            title: `Group ${Math.floor(i / chunkSize) + 1}`,
            rows: groupRows.slice(i, i + chunkSize)
        })
    }
    sections.push({
        title: 'Aksi Lain',
        rows: [
            { title: 'Jalankan ke Sab Group', id: `${pfx}autojpm target all` },
            { title: 'Selesai', id: `${pfx}autojpm target done` }
        ]
    })

    return KUREZA.sendMessage(m.chat, {
        image: { url: global.image && global.image.menu },
        caption: `Chunein Group TARGET AUTO JPM\n\n` +
            `Tap naam group ke liye add kar raha/delete kar raha se target.\n` +
            `[v] = ho chuka dipilih | [ ] = abhi nahi dipilih\n\n` +
            `Group terpilih: ${currentTarget.length}`,
        buttons: [
            {
                buttonId: 'autojpm_target_pilih',
                buttonText: { displayText: 'Pilih Grup' },
                type: 4,
                nativeFlowInfo: {
                    name: 'single_select',
                    paramsJson: JSON.stringify({
                        title: 'List Group',
                        sections
                    })
                }
            }
        ],
        headerType: 4,
        viewOnce: true,
        contextInfo: {
            mentionedJid: [m.sender]
        }
    }, { quoted: m })
}

let handler = async (m, { KUREZA, command, text, isCreator, Reply, prefix }) => {
    if (!isCreator) return Reply('Fitur ini khusus untuk Owner Bot!')

    startJPMScheduler(KUREZA)

    const cmd = String(command || '').toLowerCase()
    const pfx = prefix || '.'
    const args = text ? text.trim().split(/\s+/).filter(Boolean) : []

    // ================= ADDJPM =================
    if (cmd === 'addjpm') {
        const quoted = m.quoted ? m.quoted : null
        const quotedMime = quoted ? (quoted.msg || quoted).mimetype || '' : ''
        const isQuotedImage = quoted && /image/.test(quotedMime)

        const pesan = text ? text.trim() : ''
        if (!pesan) {
            return KUREZA.sendMessage(m.chat, {
                text: `Add karein Paigham AUTO JPM\n\n` +
                    `Format:\n${pfx}addjpm <paigham>\n\n` +
                    `Misaal:\n${pfx}addjpm Promo din ye mat sampai kelewatan!\n\n` +
                    `Sakta hai bhi reply foto sambil ketik command di atas ke liye bhej raha foto + caption.\n` +
                    `Interval pengiriman diatur lewat: ${pfx}autojpm interval <durasi>\nMisaal: ${pfx}autojpm interval 1jam`
            }, { quoted: m })
        }

        let media = null
        if (isQuotedImage) {
            try {
                const buffer = await quoted.download()
                if (buffer) {
                    media = { data: buffer.toString('base64'), mimetype: quotedMime }
                }
            } catch (e) {
                return Reply('Gagal mengambil foto yang direply. Coba lagi.')
            }
        }

        const job = addJob(pesan, m.sender, media)

        if (!loadJPM().enabled) setEnabled(true)
        setRunning(true)

        const dbNow = loadJPM()

        return KUREZA.sendMessage(m.chat, {
            text: `Paigham AUTO JPM Shamil kiya gaya\n\n` +
                `ID: ${job.id}\n` +
                `Paigham: ${pesan}\n` +
                `Foto: ${media ? 'Ya' : 'Tidak'}\n` +
                `Interval: har ${dbNow.intervalLabel}\n` +
                `Target: ${targetLabel(dbNow.target)}\n\n` +
                `Paigham ye automatic bheja gaya ke group har ${dbNow.intervalLabel}.\n` +
                `Tabdeel karein interval ke sath: ${pfx}autojpm interval <durasi>\n` +
                `Atur target group ke sath: ${pfx}autojpm target`
        }, { quoted: m })
    }

    // ================= LISTJPM =================
    if (cmd === 'listjpm') {
        const db = loadJPM()
        if (!db.jobs || db.jobs.length === 0) {
            return Reply(`Abhi nahi maujood hai jadwal Auto JPM.\n\nTambahkan ke sath:\n${pfx}addjpm <paigham>`)
        }

        let teks = `List AUTO JPM\n\n`
        teks += `Status: ${statusLabel(db)}\n`
        teks += `Interval: har ${db.intervalLabel}\n`
        teks += `Target: ${targetLabel(db.target)}\n`
        teks += `Total Paigham: ${db.jobs.length}\n\n`

        db.jobs.forEach((job, i) => {
            const sisa = job.nextRun - Date.now()
            const preview = job.text.length > 60 ? job.text.slice(0, 60) + '...' : job.text
            teks += `${i + 1}. ID: ${job.id}\n`
            teks += `   ${job.image ? '[foto]' : '[teks]'} ${preview}\n`
            teks += `   Berikutnya: ${sisa > 0 ? humanizeMs(sisa) + ' lagi' : 'segera'}\n\n`
        })

        teks += `Perintah:\n`
        teks += `${pfx}runjpm <id> - jalankan abhi\n`
        teks += `${pfx}deljpm <id> - delete karein paigham\n`
        teks += `${pfx}runjpm all - jalankan sab paigham abhi\n`
        teks += `${pfx}autojpm interval <durasi> - tabdeel karein interval`

        const runRows = [{ title: 'Jalankan Sab Abhi', id: `${pfx}runjpm all` }]
        db.jobs.forEach((job) => {
            runRows.push({ title: `Jalankan #${job.id.slice(-4)}`, id: `${pfx}runjpm ${job.id}` })
        })

        const delRows = db.jobs.map((job) => ({
            title: `Delete karein #${job.id.slice(-4)}`,
            id: `${pfx}deljpm ${job.id}`
        }))

        return KUREZA.sendMessage(m.chat, {
            image: { url: global.image && global.image.menu },
            caption: teks,
            buttons: [
                {
                    buttonId: 'listjpm_pilih',
                    buttonText: { displayText: 'Pilih Aksi' },
                    type: 4,
                    nativeFlowInfo: {
                        name: 'single_select',
                        paramsJson: JSON.stringify({
                            title: 'Kelola Paigham Auto JPM',
                            sections: [
                                { title: 'Jalankan', rows: runRows },
                                { title: 'Hapus', rows: delRows }
                            ]
                        })
                    }
                }
            ],
            headerType: 4,
            viewOnce: true,
            contextInfo: {
                mentionedJid: [m.sender]
            }
        }, { quoted: m })
    }

    // ================= DELJPM =================
    if (cmd === 'deljpm') {
        if (!args[0]) {
            return Reply(`Daalein ID jadwal!\n\nMisaal: ${pfx}deljpm <id>\nAtau: ${pfx}deljpm all (delete karein sab)\n\nLihat list: ${pfx}listjpm`)
        }

        if (args[0].toLowerCase() === 'all') {
            deleteAllJobs()
            return Reply('Semua jadwal Auto JPM berhasil dihapus.')
        }

        const ok = deleteJob(args[0])
        if (!ok) return Reply(`Jadwal ke sath ID ${args[0]} nahi mila.\n\nLihat list: ${pfx}listjpm`)
        return Reply(`Jadwal ${args[0]} kamyab delete kiya gaya.`)
    }

    // ================= RUNJPM =================
    if (cmd === 'runjpm') {
        if (!args[0]) return Reply(`Daalein ID jadwal ya ketik all.\n\nMisaal: ${pfx}runjpm all`)

        const db = loadJPM()
        if (!db.jobs || db.jobs.length === 0) return Reply('Belum ada jadwal Auto JPM.')

        await KUREZA.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

        if (args[0].toLowerCase() === 'all') {
            let totalSukses = 0
            let totalGagal = 0
            let totalGrup = 0

            for (const job of db.jobs) {
                const result = await sendJPMJob(KUREZA, job, db.target)
                totalSukses += result.sukses
                totalGagal += result.gagal
                totalGrup = result.total
            }

            await KUREZA.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
            return Reply(`Sab jadwal (${db.jobs.length}) telah dijalankan ke ${totalGrup} group.\nSukses: ${totalSukses} | Nakaam: ${totalGagal}`)
        }

        const job = getJob(args[0])
        if (!job) {
            await KUREZA.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
            return Reply(`Jadwal ke sath ID ${args[0]} nahi mila.`)
        }

        const result = await sendJPMJob(KUREZA, job, db.target)
        await KUREZA.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
        return Reply(`Jadwal ${job.id} telah dijalankan.\nGrup terkirim: ${result.sukses}/${result.total}${result.gagal ? ` (gagal: ${result.gagal})` : ''}`)
    }

    // ================= AUTOJPM =================
    if (cmd === 'autojpm') {
        const sub = (args[0] || '').toLowerCase()
        const db = loadJPM()

        if (!sub) {
            const teksMenu = `AUTO JPM (Jadwal Paigham Massal)\n\n` +
                `Feature ye bhej raha paigham (sakta hai + foto) automatic ke group secara berkala baghair tag member.\n\n` +
                `Status: ${statusLabel(db)}\n` +
                `Interval: har ${db.intervalLabel}\n` +
                `Target: ${targetLabel(db.target)}\n` +
                `Paigham tersimpan: ${db.jobs.length}\n\n` +
                `Ya istemal karein command:\n` +
                `${pfx}addjpm <paigham>\n${pfx}autojpm interval <durasi>\n${pfx}listjpm\n${pfx}deljpm <id>`

            return KUREZA.sendMessage(m.chat, {
                image: { url: global.image && global.image.menu },
                caption: teksMenu,
                buttons: [
                    {
                        buttonId: 'autojpm_menu_pilih',
                        buttonText: { displayText: 'Pilih Aksi' },
                        type: 4,
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: 'Menu Auto JPM',
                                sections: [
                                    {
                                        title: 'Kontrol',
                                        rows: [
                                            { title: 'Aktifkan', id: `${pfx}autojpm on` },
                                            { title: 'Matikan', id: `${pfx}autojpm off` },
                                            { title: 'Lanjutkan (Start)', id: `${pfx}autojpm start` },
                                            { title: 'Jeda (Stop)', id: `${pfx}autojpm stop` }
                                        ]
                                    },
                                    {
                                        title: 'Pengaturan',
                                        rows: [
                                            { title: 'Atur Target Group', id: `${pfx}autojpm target` },
                                            { title: 'Dekhein Paigham', id: `${pfx}listjpm` }
                                        ]
                                    }
                                ]
                            })
                        }
                    }
                ],
                headerType: 4,
                viewOnce: true,
                contextInfo: {
                    mentionedJid: [m.sender]
                }
            }, { quoted: m })
        }

        if (sub === 'on') {
            setEnabled(true)
            const teksOn = `AUTO JPM DIAKTIFKAN\n\n` +
                `Abhi meherbani kar ke atur target pengiriman & interval, lalu tambahkan paigham ke sath:\n` +
                `${pfx}addjpm <paigham>\n\n` +
                `Misaal:\n${pfx}addjpm Promo din ye mat sampai kelewatan!\n\n` +
                `Interval waqt ye: har ${db.intervalLabel}\nUbah ke sath: ${pfx}autojpm interval <durasi>`

            return KUREZA.sendMessage(m.chat, {
                image: { url: global.image && global.image.menu },
                caption: teksOn,
                buttons: [
                    {
                        buttonId: 'autojpm_on_pilih',
                        buttonText: { displayText: 'Pilih Target' },
                        type: 4,
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: 'Target Pengiriman',
                                sections: [
                                    {
                                        title: 'Target',
                                        rows: [
                                            { title: 'Jalankan ke Sab Group', id: `${pfx}autojpm target all` },
                                            { title: 'Chunein Group', id: `${pfx}autojpm target chunein` }
                                        ]
                                    }
                                ]
                            })
                        }
                    }
                ],
                headerType: 4,
                viewOnce: true,
                contextInfo: {
                    mentionedJid: [m.sender]
                }
            }, { quoted: m })
        }

        if (sub === 'off') {
            setEnabled(false)
            return Reply('Auto JPM dinonaktifkan. Semua pesan berhenti terkirim (data tetap tersimpan).')
        }

        if (sub === 'start') {
            if (!db.enabled) return Reply(`Auto JPM abhi nahi on!\n\nAktifkan dulu ke sath: ${pfx}autojpm on`)
            if (!db.jobs || db.jobs.length === 0) return Reply(`Abhi nahi maujood hai paigham!\n\nTambahkan ke sath: ${pfx}addjpm <paigham>`)
            setRunning(true)
            return Reply('Auto JPM dilanjutkan. Pesan akan berjalan kembali secara otomatis.')
        }

        if (sub === 'stop') {
            setRunning(false)
            return Reply(`Auto JPM dijeda. Pengiriman paigham berhenti sementara.\n\nGunakan ${pfx}autojpm start ke liye melanjutkan.`)
        }

        if (sub === 'status') {
            return Reply(
                `STATUS AUTO JPM\n\n` +
                `On: ${db.enabled ? 'Ya' : 'Tidak'}\n` +
                `Berjalan: ${db.running ? 'Ya' : 'Tidak (dijeda)'}\n` +
                `Interval: har ${db.intervalLabel}\n` +
                `Target: ${targetLabel(db.target)}\n` +
                `Total Paigham: ${db.jobs.length}`
            )
        }

        if (sub === 'interval') {
            const intervalArgs = args.slice(1)
            if (intervalArgs.length === 0) {
                return Reply(
                    `INTERVAL AUTO JPM\n\n` +
                    `Interval waqt ye: har ${db.intervalLabel}\n\n` +
                    `Tabdeel karein ke sath:\n${pfx}autojpm interval <durasi>\n\n` +
                    `Satuan durasi: second/minute/ghanta/din (sakta hai disingkat s/m/j/h)\n` +
                    `Misaal: ${pfx}autojpm interval 1jam`
                )
            }

            const durasi = parseDurationToken(intervalArgs)
            if (!durasi) {
                return Reply(`Format durasi ghalat hai!\n\nMisaal: ${pfx}autojpm interval 1jam\nSatuan: second/minute/ghanta/din (sakta hai disingkat s/m/j/h)`)
            }

            setJPMInterval(durasi.ms, durasi.label)
            return Reply(`Interval Auto JPM tabdeel kiya gaya menjadi har ${durasi.label}.\n\nBerlaku ke liye sab paigham jo ho chuka/akan shamil kiya gaya.`)
        }

        if (sub === 'target') {
            const targetSub = (args[1] || '').toLowerCase()

            if (!targetSub) return sendTargetPicker(KUREZA, m, pfx)

            if (targetSub === 'all' || targetSub === 'reset') {
                setTarget('all')
                return Reply('Target Auto JPM diatur ke Semua Grup.')
            }

            if (targetSub === 'pilih') {
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'add' && args[2]) {
                addTargetGroup(args[2])
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'del' && args[2]) {
                delTargetGroup(args[2])
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'done') {
                const dbDone = loadJPM()
                const total = Array.isArray(dbDone.target) ? dbDone.target.length : 0
                return Reply(`Target tersimpan: ${total} group dipilih.\n\nSekarang tambahkan paigham ke sath:\n${pfx}addjpm <paigham>`)
            }

            return Reply(`Sub command target nahi dikenal.\n\nKetik ${pfx}autojpm target ke liye memilih group.`)
        }

        return Reply(`Sub command nahi dikenal.\n\nKetik ${pfx}autojpm ke liye melihat menu Auto JPM.`)
    }
}

handler.command = ['autojpm', 'addjpm', 'listjpm', 'deljpm', 'runjpm']
handler.owner = true

module.exports = handler
