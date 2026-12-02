// cr: Abdul MD
// _system/cmd-del — satu file: metadata + kode feature (gabungan se engine6/plugins/_system/cmd-del.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "delcmd",
  "command": [
    "delcmd"
  ],
  "category": "owner",
  "desc": "Command delcmd",
  "usage": "delcmd",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/_system").split('\\').join('/')
module.exports = __hm.plugin("_system/cmd-del", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cmd-del.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async (m) => {
  	let hash;
  	if (m.quoted && m.quoted.fileSha256) hash = m.quoted.fileSha256;
  	if (!hash) throw `Nahi maujood hai hash`;
  	let sticker = global.db.data.sticker;
  	if (sticker[hash] && sticker[hash].locked) throw 'Kamu tidak memiliki izin untuk menghapus perintah stiker ini';
  	delete sticker[hash];
  	m.reply(`Berhasil!`);
  };
  
  handler.help = ['delcmd'];
  handler.tags = ['database'];
  handler.command = ['delcmd'];
  
  const __haimiya_default = handler;;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
