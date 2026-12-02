// cr: Abdul MD
// Feature _hooks izafi (jawab game, keamanan group) — dipasang bersama feature naya se plugins.zip
module.exports = require("../../lib/adapter/e2.js").hook([
  "vxnew/events/group_security",
  "vxnew/game/cc-sd_ans",
  "vxnew/game/kabupaten_ans",
  "vxnew/game/karakter-freefire_ans",
  "vxnew/game/tebakkartun_ans"
])
