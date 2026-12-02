// cr: Abdul MD
// Port se 'plugin naya' (ongc.js) — logika & text output sama ke sath plugin asal; dijalankan lewat lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { getGroup, updateData, reply, usedPrefix }) => {
	if (!m.isGroup) return reply(`Command *${usedPrefix}ongc* sirf sakta hai istemal hota hai *di mein group*!`);

	const group = await getGroup(m.chat);

	if (group.gcbypass === 1) {
		return reply(
			`Group ye *ho chuka* mein status bypass (*ON*).\n` +
			`Member tetap sakta hai istemal karein feature bot walau bot ho raha mode *self*.`
		);
	}

	await updateData('groups', m.chat, 'gcbypass', 1);

	return reply(
		`*Bypass mode-self diaktifkan* ke liye group ye!\n\n` +
		`Shuru karein abhi, walaupun bot ho raha mode *self*, sab member di group ye tetap sakta hai memakai feature-feature bot.\n\n` +
		`Ketik *${usedPrefix}offgc* ke liye mematikan wapis.`
	);
};

handler.command = ['ongc'];
handler.group = true;
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
