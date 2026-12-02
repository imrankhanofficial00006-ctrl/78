// cr: Abdul MD
// Interactive HTML Game: ❌⭕ Kata-Kata — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'ttt.html')

module.exports = {
  name: 'ttthtml',
  command: ["ttthtml", "katakata"],
  category: 'rich',
  emoji: '❌',
  desc: 'Kata-Kata (Tic-Tac-Toe AI) HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '❌⭕ Kata-Kata — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[TTTHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
