// cr: Abdul MD
// Brand New NSFW Category Menu
'use strict'

module.exports = {
  name: 'nsfwmenu',
  command: ['nsfwmenu', 'menu18', 'adultmenu'],
  category: 'nsfw',
  emoji: '🔞',
  desc: 'Abdul MD ke tamam naye NSFW 18+ commands ki list dekhein',
  usage: '',
  run: async ({ prefix, reply }) => {
    const p = prefix || '.'
    return reply([
      '╭───「 🔞 *ABDUL MD — NSFW 18+ MENU* 」───╮',
      '│ *⚙️ CONTROL:*',
      `│ • *${p}nsfw on/off* — Group NSFW ON/OFF`,
      '│',
      '│ *🎨 ANIME NSFW ART:*',
      `│ • *${p}waifunsfw* — Random NSFW Waifu`,
      `│ • *${p}nekonsfw* — Random NSFW Neko`,
      `│ • *${p}trapnsfw* — Random NSFW Trap`,
      `│ • *${p}bjnsfw* — Random NSFW Blowjob Art`,
      `│ • *${p}waifuim [tag]* — HD Anime NSFW (hentai/ecchi/milf/ass/oral/paizuri/ero)`,
      '│',
      '│ *📸 REAL & GIF NSFW:*',
      `│ • *${p}nsfw4k* — 4K Real Adult Photo`,
      `│ • *${p}nsfwgif* — Adult Animated GIF`,
      `│ • *${p}nsfwpack <type>* — Custom Art (ass/boobs/thigh/pussy/anal/hentai/hneko/hboobs)`,
      '│',
      '│ *🔥 18+ SPICY GAMES & STORIES:*',
      `│ • *${p}nsfwtruth* — 18+ Spicy Truth Sawal`,
      `│ • *${p}nsfwdare* — 18+ Spicy Dare Challenge`,
      `│ • *${p}nsfwwyr* — 18+ Would You Rather`,
      `│ • *${p}nsfwstory [topic]* — AI 18+ Romantic Story`,
      '╰─────────────────────────────────────────╯'
    ].join('\n'))
  }
}
