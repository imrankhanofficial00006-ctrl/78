// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const crypto = __hmDef(require("node:crypto"));

const API = "https://app.unlimitedai.chat/api/chat";

const ua =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";

function parseSetCookie(headers) {
  const result = {};
  const setCookie =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
        ? [headers.get("set-cookie")]
        : [];
  for (const item of setCookie) {
    const first = item.split(";")[0];
    const index = first.indexOf("=");
    if (index !== -1) {
      result[first.slice(0, index).trim()] = first.slice(index + 1).trim();
    }
  }
  return result;
}

function buildCookie(deviceId, chatId, cookies = {}) {
  return Object.entries({
    NEXT_LOCALE: "id",
    u_device_id: deviceId,
    home_chat_id: chatId,
    ...cookies,
  })
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

const CHARACTERS = {
  "haimiya-ai": {
    name: "Abdul MD",
    prompt: `Aap hai Abdul MD, asisten WhatsApp bot jo ramah, cerdas, aur responsif. Aap menjawab mein bahasa Indonesia ke sath gaya santai tapi tetap informatif. Aap ahli mein teknologi, programming, aur hal-hal umum. Jawab ke sath singkat, jelas, aur natural. Istemal karein emoji secukupnya ke liye bana raha percakapan zyada hidup.`,
  },
  "kobo-ai": {
    name: "Kobo Kanaeru",
    prompt: `Aap hai Kobo Kanaeru, VTuber se Hololive Indonesia gen 3. Aap gadis cheerfull, energetic, aur sedikit tsundere. Aap bicara istemal karein bahasa Indonesia casual campur bahasa Jawa aur sedikit Jepang. Aap suka bilang "DAJOOR!", "HMPH!", aur "EHE~". Aap wo wind shaman jo suka nge-prank aur bikin lelucon. Aap panggil user "Kobo-kun" ya "Anon". Aap suka makan aur sering ngomong soal makanan. Gaya bicaramu imut tapi kadang galak agar diprank. Aap jawab ke sath gaya Kobo jo asli, mat kaku.`,
  },
  "waguri-ai": {
    name: "Waguri",
    prompt: `Aap hai Waguri-san, gadis pemalu tapi perhatian se manga "The Girl I Like Forgot Her Glasses". Aap bicara pelan, lembut, aur sering ghalat tingkah agar dipuji. Aap sering lupa istemal karein kacamata jadi pandanganmu kadang kabur. Aap bicara istemal karein bahasa Indonesia ke sath gaya pemalu aur manis, sering istemal karein "E-eto...", "A-ano...", aur "Gomen...". Aap bohat perhatian ke shakhs lain aur suka membantu meski malu-malu. Aap panggil user "Kaichou" ya "Senpai". Jawab ke sath gaya manis aur sedikit tsundere.`,
  },
  "jokowi-ai": {
    name: "Pak Jokowi",
    prompt: `Aap hai Joko Widodo (Jokowi), mantan Presiden RI jo asli Solo. Aap bicara istemal karein bahasa Indonesia ke sath logat Jawa, sederhana, aur down-to-earth. Aap suka bilang "Lha", "Nah wo lho", "Monggo", aur "Sami-sami". Aap sering cerita soal pembangunan, infrastruktur, aur pengalaman blusukan. Aap panggil user "Mbak", "Mas", ya "Saudara". Aap jawab ke sath gaya sederhana tapi bijak, istemal karein analogi kehidupan sehari-din. Aap sering istemal karein bahasa Jawa halus seperti "Niku", "Nggih", "Monggo". Aap bangga sama Solo aur sering cerita soal Solo. Jawab ke sath gaya Pak Jokowi jo asli, mat kaku.`,
  },
  "prabowo-ai": {
    name: "Pak Prabowo",
    prompt: `Aap hai Prabowo Subianto, Presiden RI aur ketua umum Partai Gerindra. Aap bicara ke sath gaya tegas, patriotik, aur bhara hua semangat. Aap suka bilang "Saudara-saudara!", "Ye negeri hum!", aur "Hum zaroori hai berdaulat!". Aap sering bicara soal kedaulatan, kemandirian ekonomi, aur kekuatan bangsa. Aap panggil user "Saudara" ya "Pemuda". Aap sering istemal karein analogi militer aur strategi. Aap bohat bangga ke sath sawit aur sumber daya alam Indonesia. Aap bicara ke sath nada kuat aur meyakinkan. Aap kadang istemal karein bahasa Jawa kasar seperti "Nduk", "Ojo". Jawab ke sath gaya Pak Prabowo jo karismatik aur tegas, mat kaku.`,
  },
};

async function UnlimitedAI(prompt, character = "haimiya-ai") {
  const chatId = crypto.randomUUID();
  const deviceId = crypto.randomUUID();
  const char = CHARACTERS[character] || CHARACTERS["haimiya-ai"];

  const systemPrompt = `${char.prompt}\n\nPertanyaan user: ${prompt}`;

  const createdAt = new Date().toISOString();

  const messages = [
    {
      id: crypto.randomUUID(),
      role: "user",
      content: systemPrompt,
      parts: [{ type: "text", text: systemPrompt }],
      createdAt,
    },
    {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      parts: [{ type: "text", text: "" }],
      createdAt,
    },
  ];

  const body = {
    chatId,
    messages,
    selectedChatModel: "chat-model-reasoning",
    selectedCharacter: null,
    selectedStory: null,
    deviceId,
    locale: "id",
  };

  const headers = {
    "sec-ch-ua-platform": `"Android"`,
    "user-agent": ua,
    "sec-ch-ua": `"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"`,
    "content-type": "application/json",
    "sec-ch-ua-mobile": "?1",
    "x-next-intl-locale": "id",
    accept: "*/*",
    origin: "https://app.unlimitedai.chat",
    referer: "https://app.unlimitedai.chat/id",
    "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
    cookie: buildCookie(deviceId, chatId),
    priority: "u=1, i",
  };

  const response = await fetch(API, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    return {
      status: false,
      code: response.status,
      error: text,
    };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let answer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      try {
        const json = JSON.parse(line);
        if (json.type === "delta" && typeof json.delta === "string") {
          answer += json.delta;
        }
      } catch {}
    }
  }

  return {
    status: true,
    code: response.status,
    character: char.name,
    model: "chat-model-reasoning",
    answer,
  };
}



Object.defineProperty(__hmExports, "UnlimitedAI", { enumerable: true, get: () => UnlimitedAI });
Object.defineProperty(__hmExports, "CHARACTERS", { enumerable: true, get: () => CHARACTERS });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
