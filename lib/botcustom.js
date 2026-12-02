// cr: Abdul MD
'use strict'
const st = require('./jstore.js').open('botcustom', { botname: '', botdesc: '', menuWithAudio: null, menuAudio: '' })
function apply() {
  const d = st.data || {}
  if (d.botname) global.botname = d.botname
  if (typeof d.menuWithAudio === 'boolean') global.menuWithAudio = d.menuWithAudio
  if (d.menuAudio) { global.menuAudio = d.menuAudio; global.music = d.menuAudio }
}
function savePatch(patch) { Object.assign(st.data, patch); st.save(); apply() }
module.exports = { st, apply, savePatch }
