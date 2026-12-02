// cr: Abdul MD
// Hook jawab game tebak-tebakan (baghair prefix)
const Q = require("../../lib/adapter/quiz.js")
module.exports = {
  name: 'haimiya-quiz-hook',
  hook: true,
  passive: async ({ sock, msg, from, sender, body, prefix }) => {
    if (!Q.games.has(from) || msg.key.fromMe || !body || body.startsWith(prefix)) return false
    return Q.answer(sock, from, sender, msg, body)
  }
}
