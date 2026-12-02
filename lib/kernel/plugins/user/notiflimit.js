// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';

const pluginConfig = {
    name: 'notiflimit',
    alias: [],
    category: "owner",
    description: "Mengaktifkan ya mematikan notifikasi potong limit secara global.",
    usage: ".notiflimit",
    example: ".notiflimit",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
};

async function handler(m, { sock }) {
    const db = getDatabase();

    const currentStatus = db.setting("notiflimit") ?? false;
    db.setting("notiflimit", !currentStatus);

    const newStatus = db.setting("notiflimit") ? "AKTIF ✅" : "MATI ❌";

    await m.reply(`*NOTIFIKASI LIMIT (GLOBAL)*\n\nStatus waqt ye: *${newStatus}*\n\n> Jab on, bot akan selalu memberitahu sisa limit Sab User har kali maujood hai pemotongan waqt menggunakan feature bot.`);
}

export default rpgPlugin(pluginConfig, handler, { tag: 'user' });
