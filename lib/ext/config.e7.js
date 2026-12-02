// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
// Jembatan config: plugin nateeja port Abdul MD memakai bentuk config jo sama ke sath Abdul MD,
// jadi cukup istemal karein ulang Abdul MD/config.js (identitas bot, APIkey proxy, isOwner/isPremium, dll).
const __hmm0 = require("./config.e3.js"); const config = __hmDef(__hmm0); const { isOwner, isPremium, isPartner, isBanned, isSelf, getOwnerName, getConfig } = __hmm0;
const __hmDefault = config

// naam purana jo istemal hota hai beberapa feature Abdul MD (sebelumnya nahi diekspor -> feature nakaam dimuat)
const HAIMIYA_CORE_CONFIG = config
const HAIMIYA_DEVELOPER = (config && config.bot && (config.bot.developer || config.bot.author)) || 'Abdul MD'

Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
Object.defineProperty(__hmExports, "isOwner", { enumerable: true, get: () => isOwner });
Object.defineProperty(__hmExports, "isPremium", { enumerable: true, get: () => isPremium });
Object.defineProperty(__hmExports, "isPartner", { enumerable: true, get: () => isPartner });
Object.defineProperty(__hmExports, "isBanned", { enumerable: true, get: () => isBanned });
Object.defineProperty(__hmExports, "isSelf", { enumerable: true, get: () => isSelf });
Object.defineProperty(__hmExports, "getOwnerName", { enumerable: true, get: () => getOwnerName });
Object.defineProperty(__hmExports, "getConfig", { enumerable: true, get: () => getConfig });
Object.defineProperty(__hmExports, "HAIMIYA_CORE_CONFIG", { enumerable: true, get: () => HAIMIYA_CORE_CONFIG });
Object.defineProperty(__hmExports, "HAIMIYA_DEVELOPER", { enumerable: true, get: () => HAIMIYA_DEVELOPER });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
