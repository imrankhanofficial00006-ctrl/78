// cr: Abdul MD
// Port se 'plugin naya' (premium.js) — logika & text output sama ke sath plugin asal; dijalankan lewat lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const fs = require('fs')

const handler = async (m, { sock, text, args, command, reply, premium, example }) => {
	switch (command) {
		case 'listprem':
		case 'listpremium':
			{
				if (m.isBaileys) return m.reply('ngapain 😂?');
				if (premium.length < 1) return m.reply('Nahi maujood hai user premium');
				let teks = `*List User Premium*\n\n`;
				for (let i of premium) {
					teks += `* ${i.split('@')[0]} (@${i.split('@')[0]})\n`;
				}
				sock.sendMessage(m.chat, { text: teks, mentions: premium }, { quoted: m });
			}
			break;

		case 'addprem':
		case 'addpremium':
			{
				if (m.isBaileys) return m.reply('ngapain 😂?');

				let targetJid = null;
				if (args[0]) {
					const clean = args[0].replace(/[^0-9]/g, '');
					if (!clean) return reply(example(`reply/tag/nomor`));
					targetJid = clean + '@s.whatsapp.net';
				} else if (m.quoted?.sender) {
					targetJid = m.quoted.sender;
				} else if (m.mentionedJid?.[0]) {
					targetJid = m.mentionedJid[0];
				}
				if (!targetJid) return reply(example(`reply/tag/nomor`));

				const isLid = targetJid.endsWith('@lid');
				if (!isLid) {
					let ceknya = await sock.onWhatsApp(targetJid);
					if (ceknya.length == 0) return reply(`Number likhein jo valid aur terdaftar di WhatsApp!`);
				}

				if (!require("../../lib/adapter/owner.js").addPrem(targetJid)) return reply('Number ho chuka maujood hai di list premium');
				reply(`Kamyab menambahkan ${targetJid.split('@')[0]}${isLid ? ' (lid)' : ''} ke list premium`);
			}
			break;

		case 'delprem':
		case 'delpremium':
			{
				if (m.isBaileys) return m.reply('ngapain 😂?');

				let targetJid = null;
				if (args[0]) {
					const clean = args[0].replace(/[^0-9]/g, '');
					if (!clean) return reply(example(`reply/tag/nomor`));
					targetJid = clean + '@s.whatsapp.net';
				} else if (m.quoted?.sender) {
					targetJid = m.quoted.sender;
				} else if (m.mentionedJid?.[0]) {
					targetJid = m.mentionedJid[0];
				}
				if (!targetJid) return reply(example(`reply/tag/nomor`));

				if (!require("../../lib/adapter/owner.js").delPrem(targetJid)) return reply('Number nahi mila di list premium');
				const removed = targetJid;
				reply(`Kamyab delete kar raha ${removed.split('@')[0]} se list premium`);
			}
			break;
	}
};

handler.command = ['listpremium', 'addpremium', 'delpremium'];
handler.owner = true;
handler.noJadiBot = true
handler.mainOwner = true

module.exports = S.wrap(handler, {"category": "owner"})
