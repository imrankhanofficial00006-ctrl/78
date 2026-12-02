// cr: Abdul MD
// owner/gantifile — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/gantifile.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "gantifile",
  "command": [
    "gantifile",
    "replacefile",
    "updatefile"
  ],
  "category": "owner",
  "desc": "change karein file apapun di server via path",
  "usage": ".gantifile <path>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gantifile", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/gantifile.js")
})
