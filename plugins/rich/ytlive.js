// cr: Abdul MD
// rich/ytlive — YouTube LIVE: talash karein & PUTAR video/gana langsung di kartu WhatsApp (media ditanam di kartu, baghair tunnel/server relay)
const { ytLive } = require('../../lib/livecmd')
module.exports = {
  name: 'ytlive', command: ['ytlive'], category: 'rich', desc: 'Talash karein & putar video/gana YouTube langsung di kartu WhatsApp',
  usage: '<unwan|link>  |  audio <unwan>', run: (ctx) => ytLive(ctx)
}
