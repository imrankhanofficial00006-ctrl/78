// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Shim Abdul MD: buttons-send.js milik Abdul MD meng-import '../import.js' (import global Abdul MD jo berat).
// Di Abdul MD cukup menyediakan global jo istemal hota hai helper pengirim.
const polls = {}
if (typeof global.getPollCommands !== 'function') global.getPollCommands = () => polls



Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
