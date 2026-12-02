// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require('fs');
const path = require('path');

const sambutanPath = './library/database/sambutanowner.json';

if (!fs.existsSync(sambutanPath)) {
    fs.writeFileSync(sambutanPath, JSON.stringify({
        enabled: true,
        lastSeen: {},
        cooldown: 15
    }, null, 2));
}

function loadSambutan() {
    try {
        return JSON.parse(fs.readFileSync(sambutanPath));
    } catch (e) {
        return { enabled: true, lastSeen: {}, cooldown: 15 };
    }
}

function saveSambutan(data) {
    fs.writeFileSync(sambutanPath, JSON.stringify(data, null, 2));
}

function isSambutanEnabled() {
    const config = loadSambutan();
    return config.enabled === true;
}

function getCooldownMinutes() {
    const config = loadSambutan();
    return config.cooldown || 15;
}

function updateLastSeen(ownerJid) {
    const config = loadSambutan();
    if (!config.lastSeen) config.lastSeen = {};
    config.lastSeen[ownerJid] = Date.now();
    saveSambutan(config);
}

function shouldSendSambutan(ownerJid) {
    const config = loadSambutan();

    if (!config.enabled) return false;

    if (!config.lastSeen || !config.lastSeen[ownerJid]) {
        return true;
    }

    const lastSeen = config.lastSeen[ownerJid];
    const now = Date.now();
    const cooldownMs = (config.cooldown || 15) * 60 * 1000;
    const timeDiff = now - lastSeen;

    return timeDiff > cooldownMs;
}

const sambutanList = [
    `𐔈⃘ ֹ ׅ *WIH Owner KU DATANG!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user siap nih chahte hain disuruh apa? raja bot dobara online~`,

    `𐔈⃘ ֹ ׅ *KING BOT IS ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner tercinta muncul, langsung auto sambut! maujood hai jo sakta hai dibantu?`,

    `𐔈⃘ ֹ ׅ *YA AMPUN Owner!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 gempar! gempar! @user jo punya bot dobara online nih~`,

    `𐔈⃘ ֹ ׅ *Owner ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user hadir! hadir! bos besar dobara chalu hai, siap-siap ngab!`,

    `𐔈⃘ ֹ ׅ *OMG Owner!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 sensor owner: beep beep! @user jo punya bot dobara online nih`,

    `𐔈⃘ ֹ ׅ *RAJA BOT HADIR!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 jo lain par minggir, @user owner ku datang! maujood hai zaroorat hai apa nih?`,

    `𐔈⃘ ֹ ׅ *BOS BESAR ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 auto sambut banayein @user owner tersayang~ siap laksanakan command!`,

    `𐔈⃘ ֹ ׅ *THE KING HAS RETURNED!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner dobara online, mode: nyamanin bos! maujood hai jo sakta hai dibantu?`,

    `𐔈⃘ ֹ ׅ *Owner DETECTED!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 wih wih wih! @user jo punya bot muncul! langsung auto sambut deh~`,

    `𐔈⃘ ֹ ׅ *GEMPAR!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner bot dobara online! semuanya par sujud dulu~ maujood hai jo sakta hai dibantu bos?`,

    `𐔈⃘ ֹ ׅ *Purana NGGAK ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 akhirnya muncul bhi! @user owner tersayang dobara online nih~`,

    `𐔈⃘ ֹ ׅ *RINDU BANGET!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 udah purana nungguin @user owner online, akhirnya dateng bhi!`,

    `𐔈⃘ ֹ ׅ *AKHIRNYA!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner jo dulu hilang, abhi muncul dobara! siap-siap ngab!`,

    `𐔈⃘ ֹ ׅ *Naya ONLINE Dobara!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 baad sekian purana, @user owner akhirnya nongol bhi!`,

    `𐔈⃘ ֹ ׅ *THE LEGEND RETURNS!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner legendaris akhirnya online dobara! auto sambut meriah!`
];

function getRandomSambutan(ownerJid, pushName) {
    const randomIndex = Math.floor(Math.random() * sambutanList.length);
    const sambutan = sambutanList[randomIndex];
    return sambutan.replace(/@user/g, `@${ownerJid.split('@')[0]}`);
}

module.exports = {
    loadSambutan,
    saveSambutan,
    isSambutanEnabled,
    getRandomSambutan,
    updateLastSeen,
    shouldSendSambutan,
    getCooldownMinutes
};