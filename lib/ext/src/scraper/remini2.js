// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { Tools } = require("abot-scraper");

const tools = new Tools();

/**
 * Scraper Remini (Image Enhancer) - via package abot-scraper
 * Tidak butuh upload ke host luar, buffer diproses langsung.
 * @param {Buffer} imageBuffer - Buffer dari gambar yang ingin di-HD-kan
 * @returns {Promise<Buffer>} - Buffer gambar hasil HD
 */
async function remini2(imageBuffer) {
  let result;

  // Koshish karein Remini V2 dulu, fallback ke V1 agar nakaam
  try {
    result = await tools.reminiV2(imageBuffer);
    console.log('[Remini2] Nateeja reminiV2:', JSON.stringify(result));
  } catch (err) {
    console.error('[Remini2] reminiV2 nakaam, koshish karein reminiV1:', err.message);
    try {
      result = await tools.reminiV1(imageBuffer);
      console.log('[Remini2] Nateeja reminiV1:', JSON.stringify(result));
    } catch (err2) {
      console.error('[Remini2] reminiV1 bhi nakaam:', err2.message);
      throw new Error('Process karne mein nakami hui tasveer (V1 & V2 sama-sama nakaam).');
    }
  }

  // Nateeja se abot-scraper sakta hai berupa Buffer langsung, ya objek berisi url/base64.
  // Hum handle beberapa kemungkinan bentuk nateeja di sini:
  if (Buffer.isBuffer(result)) {
    return result;
  }

  if (result?.data && Buffer.isBuffer(result.data)) {
    return result.data;
  }

  const resultUrl =
    result?.result?.image_url ||
    result?.url ||
    result?.image_data ||
    result?.link;

  if (resultUrl && typeof resultUrl === 'string') {
    const axios = (await import('axios')).default;
    const { data } = await axios.get(resultUrl, { responseType: 'arraybuffer' });
    return Buffer.from(data);
  }

  throw new Error(`Format nateeja nahi dikenali. Respons: ${JSON.stringify(result)}`);
}
Object.defineProperty(__hmExports, "remini2", { enumerable: true, get: () => remini2 });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
