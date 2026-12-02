// cr: Abdul MD
// owner/savebotch — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/savebotch.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "savebotch",
  "command": [
    "savebotch",
    "sbc",
    "wlchannel",
    "channelwl"
  ],
  "category": "owner",
  "desc": "Daftarkan saluran (channel) tertentu supaya bot bisa dipakai di situ walau mode onlygc Active, plus opsi owner-only per saluran",
  "usage": ".savebotch <add/del/list/ownerOnly> [jid/link saluran] [on/off]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/savebotch", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/savebotch.js")
})
