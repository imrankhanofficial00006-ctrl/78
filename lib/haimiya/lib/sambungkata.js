// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const sambungKataSessions = new Map();
const TIME_LIMIT = 30000;
const MAX_ERRORS = 3;

function getLastLetters(word) {
    word = word.toLowerCase();
    const letters = [];
    if (word.length > 0) {
        letters.push(word.slice(-1));
    }
    if (word.length >= 2) {
        letters.push(word.slice(-2));
    }
    return letters;
}

function getNextPlayer(currentPlayerJid, session) {
    const players = session.players;
    const currentIndex = players.indexOf(currentPlayerJid);
    const nextIndex = (currentIndex + 1) % players.length;
    return players[nextIndex];
}

function endSession(chatId) {
    const session = sambungKataSessions.get(chatId);
    if (session && session.timeout) {
        clearTimeout(session.timeout);
    }
    sambungKataSessions.delete(chatId);
}

async function handleTimeout(diezy, chatId) {
    const session = sambungKataSessions.get(chatId);
    if (!session || session.status !== 'playing') return;
    const currentPlayerJid = session.currentPlayer;
    session.errors++;
    let message = `⏳ *Waqt @${currentPlayerJid.split('@')[0]} khatam!* Kata sebelumnya: *${session.currentWord.toUpperCase()}*.`;

    if (session.errors >= MAX_ERRORS) {
        message += `\n\n❌ Limit error game telah mencapai ${MAX_ERRORS}. *@${currentPlayerJid.split('@')[0]}* haar gaye!`;
        message += `\n\n*Permainan Sambung Kata khatam!*`;
        await diezy.sendMessage(chatId, { text: message, mentions: session.players });
        endSession(chatId);
        return;
    } else {
        message += `\nTotal error game: ${session.errors}/${MAX_ERRORS}.\n`;
        const prevPlayer = session.currentPlayer;
        session.currentPlayer = getNextPlayer(prevPlayer, session);
        const nextPlayerJid = session.currentPlayer;
        const requiredLetters = getLastLetters(session.currentWord);

        message += `\nGiliran selanjutnya: *@${nextPlayerJid.split('@')[0]}*.\n`;
        message += `Aap zaroori hai menjawab ke sath kata jo berawalan *${requiredLetters.join('*, atau *')}*.\n`;
        message += `*Waqt 30 second dimulai!*`;
        session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

        await diezy.sendMessage(chatId, { text: message, mentions: session.players });
    }
}

async function handleIncorrectSubmission(diezy, m, session, errorMessage) {
    session.errors++;
    clearTimeout(session.timeout);

    const currentPlayerJid = session.currentPlayer;
    let message = `${errorMessage}\n`;
    message += `Error: ${session.errors}/${MAX_ERRORS}.`;

    if (session.errors >= MAX_ERRORS) {
        message += `\n\n❌ Limit error game telah mencapai ${MAX_ERRORS}. *@${currentPlayerJid.split('@')[0]}* haar gaye!`;
        message += `\n\n*Permainan Sambung Kata khatam!*`;
        await diezy.sendMessage(m.chat, { text: message, mentions: session.players });
        endSession(m.chat);
        return;
    } else {
        const requiredLetters = getLastLetters(session.currentWord);
        message += `\nAnda abhi bhi punya kesempatan!\n`;
        message += `Aap zaroori hai menjawab ke sath kata jo berawalan *${requiredLetters.join('*, atau *')}*.\n`;
        message += `*Waqt 30 second dimulai!*`;

        session.timeout = setTimeout(() => handleTimeout(diezy, m.chat), TIME_LIMIT);

        await diezy.sendMessage(m.chat, {
            text: message,
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
    }
}

async function handleCreate(diezy, m) {
    const chatId = m.chat;
    const sender = m.sender;

    if (sambungKataSessions.has(chatId)) {
        await diezy.sendMessage(chatId, {
            text: '❌ Game Sambung Kata ho chuka maujood hai di group ye. Ketik *.sambungkata2 join* ke liye bergabung.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    const newSession = {
        chatId: chatId,
        status: 'pending',
        creator: sender,
        players: [sender],
        currentWord: null,
        usedWords: new Set(),
        currentPlayer: null,
        errors: 0,
        timeout: null
    };

    sambungKataSessions.set(chatId, newSession);

    const message = `🎲 *Game Sambung Kata Banaya gaya!* 🎲\n\n👤 Pembuat: *@${sender.split('@')[0]}*\n\nKetik *.sambungkata2 join* ke liye bergabung.\nMinimal ${MAX_ERRORS-1} pemain ke liye memulai.\n\nSetelah cukup, ketik *.sambungkata2 start <kata_pertama>* ke liye memulai permainan.`;
    await diezy.sendMessage(chatId, {
        text: message,
        mentions: [sender],
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleJoin(diezy, m) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session) {
        await diezy.sendMessage(chatId, {
            text: '❌ Nahi maujood hai Game Sambung Kata jo on. Ketik *.sambungkata2 create* ke liye bana raha game naya.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.status !== 'pending') {
        await diezy.sendMessage(chatId, {
            text: '❌ Game ho chuka dimulai. Aap nahi sakta hai bergabung abhi.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.players.includes(sender)) {
        await diezy.sendMessage(chatId, {
            text: 'Aap ho chuka bergabung mein permainan ye.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    session.players.push(sender);

    const message = `✅ *${session.players.length}. *@${sender.split('@')[0]}* kamyab bergabung!\n\nTotal pemain: ${session.players.length} shakhs.\nKetik *.sambungkata2 start <kata_pertama>* ke liye memulai.`;
    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleStart(diezy, m, args) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session) {
        await diezy.sendMessage(chatId, {
            text: '❌ Nahi maujood hai Game Sambung Kata jo on. Ketik *.sambungkata2 create* ke liye bana raha game naya.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.status === 'playing') {
        await diezy.sendMessage(chatId, {
            text: '❌ Game ho chuka berjalan.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.creator !== sender) {
        await diezy.sendMessage(chatId, {
            text: '❌ Sirf pembuat game (@' + session.creator.split('@')[0] + ') yang dapat memulai permainan.',
            mentions: [session.creator],
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.players.length < 2) {
        await diezy.sendMessage(chatId, {
            text: '❌ Minimal zaroori hai maujood hai 2 pemain ke liye memulai permainan. Waqt ye naya maujood hai ' + session.players.length + ' pemain.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    let firstWord = args[0] || 'bot';
    firstWord = firstWord.toLowerCase().trim();
    if (firstWord.length < 3) {
        await diezy.sendMessage(chatId, {
            text: '❌ Kata pertama minimal zaroori hai 3 huruf. Misaal: *.sambungkata2 start batu*',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    session.status = 'playing';
    session.currentWord = firstWord;
    session.usedWords.add(firstWord);
    session.currentPlayer = session.players[Math.floor(Math.random() * session.players.length)];

    const nextPlayerJid = session.currentPlayer;
    const requiredLetters = getLastLetters(firstWord);

    let message = `🌟 *Game Sambung Kata Dimulai!* 🌟\n`;
    message += `Pemain: ${session.players.length} shakhs.\n`;
    message += `Kata pertama: *${firstWord.toUpperCase()}*\n`;
    message += `\nGiliran pertama: *@${nextPlayerJid.split('@')[0]}*.\n`;
    message += `Aap zaroori hai menjawab ke sath kata jo berawalan *${requiredLetters.join('*, atau *')}*.\n`;
    message += `\n*PERHATIAN: Baghair API KBBI, bot sirf memeriksa qawaneen sambung kata aur duplikasi kata.*\n\n*Waqt 30 second dimulai!*`;
    session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleWordSubmission(diezy, m, text) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session || session.status !== 'playing') {
        return;
    }

    const newWord = text.toLowerCase().trim();
    if (newWord.length < 2) return;

    if (session.currentPlayer !== sender) {
        return;
    }

    const currentWord = session.currentWord;
    const requiredLetters = getLastLetters(currentWord);
    if (session.usedWords.has(newWord)) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Kata *${newWord.toUpperCase()}* ho chuka istemal hota hai! Koshish karein kata lain.`);
    }
    if (newWord.length < 3) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Kata minimal zaroori hai 3 huruf.`);
    }
    const isSambung = requiredLetters.some(letters => newWord.startsWith(letters));
    if (!isSambung) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Kata *${newWord.toUpperCase()}* nahi nyambung! Zaroori hai berawalan *${requiredLetters.join('*, atau *')}* se kata sebelumnya (*${currentWord.toUpperCase()}*).`);
    }
    clearTimeout(session.timeout);

    session.currentWord = newWord;
    session.usedWords.add(newWord);
    const prevPlayer = session.currentPlayer;
    session.currentPlayer = getNextPlayer(prevPlayer, session);
    const nextPlayerJid = session.currentPlayer;

    const nextRequiredLetters = getLastLetters(newWord);

    let message = `✅ Jawab sahi se *@${prevPlayer.split('@')[0]}*:\nKata: *${newWord.toUpperCase()}*\n`;
    message += `\nGiliran selanjutnya: *@${nextPlayerJid.split('@')[0]}*.\n`;
    message += `Aap zaroori hai menjawab ke sath kata jo berawalan *${nextRequiredLetters.join('*, atau *')}*.\n`;
    message += `*Waqt 30 second dimulai!*`;
    session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

function isWordSubmission(m, text, prefix) {
    const session = sambungKataSessions.get(m.chat);
    return session && session.status === 'playing' && text.length > 0 && !text.startsWith(prefix);
}

async function handleSambungKata(diezy, m, command, args) {
    if (!m.isGroup) {
        await diezy.sendMessage(m.chat, {
            text: '❌ Feature ye sirf sakta hai istemal hota hai di *mein group*.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    const action = args[0] ? args[0].toLowerCase() : '';

    switch (action) {
        case 'create':
            await handleCreate(diezy, m);
            break;
        case 'join':
            await handleJoin(diezy, m);
            break;
        case 'start':
            await handleStart(diezy, m, args.slice(1));
            break;
        case 'end':
            const session = sambungKataSessions.get(m.chat);
            if (!session) {
                await diezy.sendMessage(m.chat, {
                    text: '❌ Nahi maujood hai game on.',
                    contextInfo: {
                        externalAdReply: {
                            title: `💢 — ${global.botname} v${global.versi}`,
                            body: `© Powered by ${global.namaOwner}`,
                            thumbnailUrl: global.image?.reply || null,
                            sourceUrl: global.linkMenu || null,
                            mediaType: 1
                        }
                    }
                });
                return;
            }
            if (session.creator !== m.sender && !m.isAdmin) {
                await diezy.sendMessage(m.chat, {
                    text: '❌ Sirf pembuat game (@' + session.creator.split('@')[0] + ') atau admin grup yang dapat mengakhiri permainan.',
                    mentions: [session.creator],
                    contextInfo: {
                        externalAdReply: {
                            title: `💢 — ${global.botname} v${global.versi}`,
                            body: `© Powered by ${global.namaOwner}`,
                            thumbnailUrl: global.image?.reply || null,
                            sourceUrl: global.linkMenu || null,
                            mediaType: 1
                        }
                    }
                });
                return;
            }
            endSession(m.chat);
            await diezy.sendMessage(m.chat, {
                text: '✅ Game Sambung Kata telah diakhiri.',
                contextInfo: {
                    externalAdReply: {
                        title: `💢 — ${global.botname} v${global.versi}`,
                        body: `© Powered by ${global.namaOwner}`,
                        thumbnailUrl: global.image?.reply || null,
                        sourceUrl: global.linkMenu || null,
                        mediaType: 1
                    }
                }
            });
            break;
        default:
            const helpMessage = `
*🧩 SAMBUNG KATA (WORD CHAIN) 🧩*

Command:
1. *.sambungkata2 create* - Banayein sesi permainan naya.
2. *.sambungkata2 join* - Bergabung ke sesi jo ho chuka maujood hai.
3. *.sambungkata2 start <kata_pertama>* - Shuru karein permainan (minimal 2 pemain).
4. *.sambungkata2 end* - Akhiri permainan.

Waqt bermain, langsung bhejein kata jawabanmu baghair prefix command (misal: *tukang*)

*Qawaneen Singkat:*
- Ambil *1 ya 2 huruf terakhir* se kata sebelumnya (misaal: batu -> *tu* ya *u*).
- Maksimal *3 error* per game.
- Limit waqt *30 second* per giliran.
`.trim();
            await diezy.sendMessage(m.chat, {
                text: helpMessage,
                contextInfo: {
                    externalAdReply: {
                        title: `💢 — ${global.botname} v${global.versi}`,
                        body: `© Powered by ${global.namaOwner}`,
                        thumbnailUrl: global.image?.reply || null,
                        sourceUrl: global.linkMenu || null,
                        mediaType: 1
                    }
                }
            });
            break;
    }
}

module.exports = {
    handleSambungKata,
    handleWordSubmission,
    isWordSubmission,
};
