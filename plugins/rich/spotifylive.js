// cr: Abdul MD
// rich/spotifylive — Spotify LIVE: talash karein & PUTAR gana langsung di kartu WhatsApp + lirik sinkron (audio ditanam di kartu)
const { spotifyLive } = require('../../lib/livecmd')
module.exports = {
  name: 'spotifylive', command: ['spotifylive', 'spotlive'], category: 'rich', desc: 'Talash karein & putar gana Spotify langsung di kartu WhatsApp',
  usage: '<unwan gana|link track>', run: (ctx) => spotifyLive(ctx)
}
