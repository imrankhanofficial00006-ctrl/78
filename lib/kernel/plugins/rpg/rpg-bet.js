// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let confirm = {};

async function handler(m, { conn, args }) {
    if (m.sender in confirm) throw 'Kamu masih melakukan judi, tunggu sampai selesai!';

    try {
        let user = global.kdb.data.users[m.sender];
        let jumlah = args[0] && number(parseInt(args[0])) ? Math.max(parseInt(args[0]), 1) : /all/i.test(args[0]) ? Math.floor(user.money) : 1;

        if (user.money < jumlah) return m.reply('Paise aap nahi cukup!');

        confirm[m.sender] = {
            count: jumlah,
            timeout: setTimeout(() => {
                m.reply('Waqt khatam! Judi dibatalkan.');
                delete confirm[m.sender];
            }, 60_000),
        };

        conn.reply(m.chat, `Apakah aap yakin chahte hain judi?\n\n*Taruhan:* ${jumlah}\nWaktu: 60 second\nBalas *Iya* ke liye aage barhein, *Nahi* ke liye cancel.`, m);
    } catch (e) {
        console.error(e);
        if (m.sender in confirm) {
            clearTimeout(confirm[m.sender].timeout);
            delete confirm[m.sender];
        }
        m.reply('Koi error aa gaya hai (dibatalkan).');
    }
}

handler.before = async (m) => {
    if (!(m.sender in confirm)) return;
    if (m.isBaileys) return;

    let session = confirm[m.sender];
    let user = global.kdb.data.users[m.sender];
    let txt = (m.msg?.selectedDisplayText || m.text || '').trim().toLowerCase();

    // Jawab YA
    if (/^(iya|ya|y|yes)$/i.test(txt)) {
        clearTimeout(session.timeout);

        let taruhan = session.count;

        let bot = Math.ceil(Math.random() * 91);
        let kamu = Math.floor(Math.random() * 71);

        let status;
        let text;

        if (kamu > bot) {
            user.money += taruhan;
            status = 'Menang';
            text = `Mendapatkan Paise Sebesar *+${taruhan}*`;
        } else if (kamu < bot) {
            user.money -= taruhan;
            status = 'Kalah';
            text = `Kehilangan Paise Sebesar *-${taruhan}*`;
        } else {
            let bonus = Math.floor(taruhan / 1.5);
            user.money += bonus;
            status = 'Seri';
            text = `Mendapatkan Paise *+${bonus}*`;
        }

        m.reply(
            `
*Bot:*   ${bot}
*Aap:* ${kamu}

Aap *${status}*, Aap ${text}
            `.trim()
        );

        delete confirm[m.sender];
        return true;
    }

    // Jawab Nahi
    if (/^(tidak|n|no|ga|gak)$/i.test(txt)) {
        clearTimeout(session.timeout);
        delete confirm[m.sender];
        m.reply('Dibatalkan.');
        return true;
    }

    // Agar menjawab tapi nahi hai "iya/nahi", abaikan
};

handler.help = ['rpg-bet']
handler.tags = ['rpg']
handler.command = ['rpg-bet']

export default adapt(handler, { category: 'rpg', customPrefix: /^(iya|ya|y|yes|tidak|n|no|ga|gak)$/i })

function number(x = 0) {
    x = parseInt(x);
    return !isNaN(x) && typeof x == 'number';
}
