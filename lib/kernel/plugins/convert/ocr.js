// cr: Abdul MD
// .ocr  -> tabdeel karein text di mein tasveer menjadi text (bhejein / reply foto)
import { handleApiTool } from '../../lib/services/scraper.js'

// definisi feature API (sebelumnya di lib/services/scraper.js)
const spec = {
    name: 'ocr', title: 'OCR (Tasveer ke Text)', path: 'tools/ocr', kind: 'text', image: ['url'], fields: [] }

let handler = (m, ctx) => handleApiTool(spec, m, ctx)

handler.command = ['ocr']
handler.help = ['ocr']
handler.tags = ['convert']

handler.limit = true

export default handler
