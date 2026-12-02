// cr: Abdul MD
// owner/sendasset — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/sendasset.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "sendasset",
  "command": [
    "sendasset",
    "assetbrowser",
    "sendassets",
    "browseasset"
  ],
  "category": "owner",
  "desc": "Asset browser & sender — dekhein/bhejein aset se URL di config.assets",
  "usage": ".sendasset [grup] [nama-aset] [--url]",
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
module.exports = __hm.plugin("owner/sendasset", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/sendasset.js")
})
