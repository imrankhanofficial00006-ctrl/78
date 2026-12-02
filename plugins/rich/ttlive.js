// cr: Abdul MD
// rich/ttlive — TikTok LIVE: talash karein & TONTON video TikTok langsung di kartu WhatsApp (video ditanam di kartu)
const { ttLive } = require('../../lib/livecmd')
module.exports = {
  name: 'ttlive', command: ['ttlive', 'tiktoklive'], category: 'rich', desc: 'Talash karein & tonton video TikTok langsung di kartu WhatsApp',
  usage: '<kata key|link tiktok>', run: (ctx) => ttLive(ctx)
}
