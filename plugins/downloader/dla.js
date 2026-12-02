// cr: Abdul MD
const { make } = require('../../lib/dlplugin')

module.exports = make({
  name: 'dla',
  command: ['dla', 'unduhaudio'],
  desc: 'Download karein audio (MP3) se situs mana pun jo didukung yt-dlp',
  hosts: null,
  example: 'https://situs.com/video',
  label: undefined,
  audio: true
})
