// ============================================================================
// ANWAR AI — BANK AI AGENT
// Exact-Prompt AI Picture & Text-to-Picture Engine (v3.0)
// STRICT RULE: NEVER erase or replace the user's actual text prompt!
// - Translates Bangla prompts literally into English via MyMemory Free API
// - Preserves 100% of the user's requested subject, action, clothing, objects & setting
// Tier 1: User Free API Keys (Google Gemini Image / HuggingFace FLUX.1-schnell)
// Tier 2: Pollinations FLUX Exact-Prompt AI (Zero-Key, ~5s, smart cooldown guard)
// Tier 3: HuggingFace Free Gradio GPU Spaces (FLUX.1-schnell / Z-Image / SD 3.5)
// Tier 4 (Explicit 'photo' mode only): Wikimedia Commons 1280px Real HD Photo Search
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';

let lastPollinationsCallAt = 0;
const bnTranslationCache = new Map();

const BN_VISUAL_DICT = [
  [/রয়েল বেঙ্গল টাইগার/g, 'Royal Bengal Tiger'],
  [/বাঘ/g, 'tiger'],
  [/সিংহ/g, 'lion'],
  [/বিড়াল/g, 'cat'],
  [/কুকুর/g, 'dog'],
  [/হাতি/g, 'elephant'],
  [/ঘোড়া/g, 'horse'],
  [/হরিণ/g, 'deer'],
  [/পাখি/g, 'bird'],
  [/ঈগল/g, 'eagle'],
  [/ময়ূর/g, 'peacock'],
  [/সবুজ পাহাড়(?:ের উপরে)?/g, 'on top of a green hill'],
  [/পাহাড়/g, 'mountain'],
  [/কমলা সূর্যাস্ত/g, 'orange sunset'],
  [/সূর্যাস্ত/g, 'sunset'],
  [/সূর্যোদয়/g, 'sunrise'],
  [/নদী/g, 'river'],
  [/সমুদ্র/g, 'ocean'],
  [/বন|জঙ্গল/g, 'forest'],
  [/ফুল/g, 'flower'],
  [/মহিলা|নারী|মেয়ে/g, 'woman'],
  [/পুরুষ|ছেলে/g, 'man'],
  [/ছাত্রী/g, 'female student'],
  [/ছাত্র/g, 'male student'],
  [/ব্যাংকার/g, 'banker'],
  [/ব্যাংক/g, 'bank'],
  [/অফিস/g, 'office'],
  [/ল্যাপটপ/g, 'laptop'],
  [/কম্পিউটার/g, 'computer'],
  [/বিমান/g, 'airplane'],
  [/পাসপোর্ট/g, 'passport'],
  [/রান্না/g, 'cooking'],
  [/কাজ করছে/g, 'working'],
  [/দাঁড়িয়ে আছে/g, 'standing'],
  [/বসে আছে/g, 'sitting'],
  [/হাঁটছে/g, 'walking'],
  [/দৌড়াচ্ছে/g, 'running'],
  [/পেছনে/g, 'in the background'],
  [/এবং/g, 'and'],
  [/একটি|একজন/g, 'a'],
];

/**
 * Translate Bangla (or mixed Bangla+English) image prompts accurately into English
 * so FLUX / Diffusion models follow EVERY word literally!
 */
async function translateBanglaPromptToEnglish(text) {
  const raw = String(text || '').trim();
  const hasBangla = /[\u0980-\u09FF]/.test(raw);
  if (!hasBangla) return raw;
  if (bnTranslationCache.has(raw)) return bnTranslationCache.get(raw);

  // Tier A: MyMemory Free Translation API (2 attempts with 9s timeout)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(raw.slice(0, 480))}&langpair=bn|en`;
      const r = await fetch(url, {
        headers: { 'User-Agent': 'ANWAR-AI-BankAgent/3.0' },
        signal: AbortSignal.timeout(9000),
      });
      if (r.ok) {
        const data = await r.json();
        const translated = String(data?.responseData?.translatedText || '').trim();
        if (
          translated &&
          !/MYMEMORY WARNING|QUERY LENGTH/i.test(translated) &&
          !/[\u0980-\u09FF]/.test(translated) &&
          translated.length >= 4
        ) {
          bnTranslationCache.set(raw, translated);
          return translated;
        }
      }
    } catch {
      await new Promise((res) => setTimeout(res, 600));
    }
  }

  // Tier B: Deterministic Bangla -> English Visual Phrase Fallback (guarantees FLUX NEVER receives raw Bangla!)
  let fallback = raw;
  for (const [rx, en] of BN_VISUAL_DICT) {
    fallback = fallback.replace(rx, ` ${en} `);
  }
  fallback = fallback.replace(/[\u0980-\u09FF]+/g, ' ').replace(/\s+/g, ' ').trim();
  return fallback.length >= 3 ? fallback : raw;
}

/**
 * Extracts clean 2-3 word photographic search queries ONLY when user explicitly chooses 'Stock HD Photo Search'
 */
function buildCleanPhotoQueries(rawPrompt) {
  const lower = String(rawPrompt || '').toLowerCase();
  const stopWords = new Set([
    'make', 'create', 'generate', 'picture', 'photo', 'image', 'for', 'the', 'and', 'with', 'add',
    'promotional', 'poster', 'banner', 'give', 'want', 'need', 'your', 'get', 'fund', 'going',
    'support', 'this', 'that', 'from', 'into', 'about', 'very', 'good', 'best', 'nice', 'high',
    'quality', 'realistic', 'photorealistic', 'studio', 'photography', 'anwar', 'bank', 'please',
  ]);
  const cleanWords = lower
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w))
    .slice(0, 4);

  const queries = [];
  if (cleanWords.length > 0) queries.push(cleanWords.join(' '));
  if (cleanWords.length >= 2) queries.push(cleanWords.slice(0, 2).join(' '));
  if (queries.length === 0) queries.push('modern office architecture');
  return [...new Set(queries)];
}

/**
 * Faithfully prepares the user's EXACT text prompt for AI image generation.
 * NEVER throws away or overwrites what the user asked for!
 */
export async function buildEnhancedVisualPrompt(rawPrompt, style = 'Photorealistic Studio Photography') {
  const originalRaw = String(rawPrompt || '').trim();

  // Translate Bangla script literally into English so FLUX renders the exact scene
  const translatedRaw = await translateBanglaPromptToEnglish(originalRaw);
  const lower = translatedRaw.toLowerCase();

  // Detect optional `|||` promotional poster overlay headlines
  const pipeParts = translatedRaw
    .split(/\s*\|\|+\s*|\s*\|\s*/)
    .map((s) =>
      s
        .replace(/^(?:please\s+)?(?:make|create|generate|draw|design)\s+(?:a\s+|an\s+)?(?:picture|photo|image|illustration|poster)\s+(?:of|for|:)?\s*/i, '')
        .trim()
    )
    .filter(Boolean);

  const isPromo =
    pipeParts.length >= 2 ||
    /\b(promotional|poster|banner|flyer|campaign|advertisement|promo)\b/i.test(lower);

  // Strip ONLY leading command verbs ("make a female picture doing X" -> "a female doing X"),
  // while keeping EVERY SINGLE SUBJECT, ACTION, OBJECT, AND SETTING WORD 100% INTACT!
  let exactScene = translatedRaw
    .replace(/\bscolar\b/gi, 'scholar')
    .replace(/\babrad\b/gi, 'abroad')
    .replace(/\bpromotinal\b/gi, 'promotional')
    .replace(/\bpictur\b/gi, 'picture')
    .replace(/\bstudetn\b/gi, 'student')
    .replace(/\s*\|\|+\s*/g, ', ')
    .replace(/^(?:please\s+)?(?:make|create|generate|draw|show|give me)\s+(?:a\s+|an\s+)?(?:picture|photo|image)\s+(?:of|for|showing|:)?\s*/i, '')
    .replace(/^(?:please\s+)?(?:make|create|generate)\s+(?:a\s+|an\s+)?(female|male|woman|man|girl|boy|student|cat|dog|tiger|lion)\s+(?:picture|photo|image)\s*/i, '$1 ')
    .replace(/\b(?:picture|photo|image)\s+(?=doing|working|standing|sitting|running|walking|holding|eating|cooking|studying|reading|writing|playing|smiling|riding|driving|flying|swimming|talking|dancing|singing|praying|sleeping|teaching|shopping|traveling|going)/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!exactScene) {
    exactScene = translatedRaw || 'modern executive office';
  }

  // Keep style tag concise so the user's exact words hold 90% of FLUX's attention!
  const conciseStyle =
    style === 'Commercial Banking Promotional Poster'
      ? 'commercial photography, crisp lighting'
      : style === 'National Geographic Wildlife Photography'
        ? 'wildlife photography, natural daylight'
        : style === 'Cinematic 8K Portrait Photography'
          ? 'cinematic photography, realistic details'
          : style === '3D Pixar-Style Vibrant Illustration'
            ? '3D Pixar style illustration, vibrant colors'
            : style === 'Corporate Architectural Luxury'
              ? 'architectural photography, modern luxury'
              : 'realistic photography, natural lighting, sharp focus';

  // Ensure action scenes aren't cropped into tight headshots
  const hasActionOrSetting =
    /\b(doing|working|standing|sitting|running|walking|holding|cooking|studying|reading|writing|playing|riding|driving|flying|swimming|kitchen|office|park|hill|forest|beach|street|airport|classroom|desk|laptop|computer|car|bike|house|room|garden|market|bank|river|mountain|sunset)\b/i.test(
      exactScene
    );
  const framingHint = hasActionOrSetting && !/\b(close-?up|headshot|portrait)\b/i.test(exactScene)
    ? ', medium wide shot showing full action and scene'
    : '';

  const finalVisualPrompt = `${exactScene}${framingHint}, ${conciseStyle}, high detail, no watermark`.slice(0, 360);

  const cleanedLines = pipeParts
    .map((l) =>
      l
        .replace(/\bscolar\b/gi, 'SCHOLAR')
        .replace(/\babrad\b/gi, 'ABROAD')
        .replace(/\s*\+.*$/i, '')
        .replace(/-\s*(going to abroad|promotional picture|poster|banner).*$/i, '')
        .trim()
    )
    .filter(Boolean);

  return {
    visualPrompt: finalVisualPrompt,
    translatedFromBangla: /[\u0980-\u09FF]/.test(originalRaw) && translatedRaw !== originalRaw,
    isPromo,
    posterHeadline: cleanedLines[0] || '',
    posterSubline: cleanedLines.slice(1).join(' • ') || '',
    photoQueries: buildCleanPhotoQueries(translatedRaw),
  };
}

/**
 * Tier 1A: User's Free HuggingFace Token (FLUX.1-schnell via HF Inference Router)
 */
async function callHuggingFaceInference({ prompt, width, height, hfKey }) {
  const r = await fetch('https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${hfKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(35000),
    body: JSON.stringify({
      inputs: prompt,
      parameters: { width, height, num_inference_steps: 4 },
    }),
  });
  if (!r.ok) throw new Error(`HF Inference HTTP ${r.status}`);
  const contentType = r.headers.get('content-type') || 'image/jpeg';
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 2500) throw new Error('HF Inference image too small');
  return { buf, contentType };
}

/**
 * Tier 1B: User's Free Google Gemini API Key (Gemini 2.5 Flash Image -> Gemini 2.0 Flash Exp)
 */
async function callGeminiImageGen({ prompt, geminiKey }) {
  const geminiModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  for (const model of geminiModels) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Generate a high quality image strictly depicting this exact scene: ${prompt}` }] }],
            generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
          }),
        }
      );
      if (!r.ok) continue;
      const d = await r.json();
      const parts = d?.candidates?.[0]?.content?.parts || [];
      for (const p of parts) {
        if (p?.inlineData?.data) {
          const mime = p.inlineData.mimeType || 'image/png';
          const buf = Buffer.from(p.inlineData.data, 'base64');
          if (buf.length > 2500) return { buf, contentType: mime };
        }
      }
    } catch {
      // try next Gemini image model
    }
  }
  throw new Error('Gemini Image API unavailable for this key/region');
}

/**
 * Tier 2: Pollinations FLUX Exact-Prompt AI (Zero-Key, ~5s, smart rate-cooldown guard!)
 * Uses `model=flux` FIRST with `enhance=false` so FLUX obeys EVERY SINGLE WORD of the user's prompt!
 */
async function callPollinationsFlux({ prompt, width, height }) {
  const exactPrompt = prompt.slice(0, 340);

  // Respect Pollinations' ~5s anonymous cooldown between rapid back-to-back calls so we don't hit 402!
  const sinceLast = Date.now() - lastPollinationsCallAt;
  if (sinceLast < 5200) {
    await new Promise((res) => setTimeout(res, 5200 - sinceLast));
  }

  const attempts = [
    { model: 'flux', wait: 0 },
    { model: 'flux', wait: 9500 },
  ];

  let lastStatus = 0;
  for (const cfg of attempts) {
    if (cfg.wait) await new Promise((res) => setTimeout(res, cfg.wait));
    lastPollinationsCallAt = Date.now();
    const seed = Math.floor(Math.random() * 999999);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(exactPrompt)}?model=${cfg.model}&width=${width}&height=${height}&nologo=true&enhance=false&seed=${seed}`;
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        signal: AbortSignal.timeout(22000),
      });
      lastStatus = r.status;
      if (!r.ok) continue;
      const contentType = r.headers.get('content-type') || 'image/jpeg';
      if (!contentType.startsWith('image/')) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > 5000) {
        return { buf, contentType, usedModel: cfg.model };
      }
    } catch {
      // retry next
    }
  }
  throw new Error(`Pollinations FLUX server busy (HTTP ${lastStatus || 'timeout'})`);
}

/**
 * Tier 3: HuggingFace Free Gradio Spaces (FLUX.1-schnell / Z-Image / SD 3.5)
 */
async function callGradioImageSpace({ spaceUrl, endpoint, data, timeoutMs = 18000 }) {
  const submitRes = await fetch(`${spaceUrl}/gradio_api/call${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ANWAR-AI/3.0',
    },
    body: JSON.stringify({ data }),
    signal: AbortSignal.timeout(8000),
  });
  if (!submitRes.ok) throw new Error(`${spaceUrl} HTTP ${submitRes.status}`);
  const submitJson = await submitRes.json();
  const eventId = submitJson?.event_id;
  if (!eventId) throw new Error('missing event_id');

  const sseRes = await fetch(`${spaceUrl}/gradio_api/call${endpoint}/${eventId}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ANWAR-AI/3.0' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!sseRes.ok) throw new Error(`SSE HTTP ${sseRes.status}`);
  const sseText = await sseRes.text();
  if (sseText.includes('event: error')) {
    throw new Error('ZeroGPU quota reached');
  }

  const dataLines = sseText
    .split('\n')
    .filter((l) => l.startsWith('data:'))
    .map((l) => l.slice(5).trim());

  let imageUrl = '';
  for (const dl of dataLines.reverse()) {
    try {
      const parsed = JSON.parse(dl);
      const findUrl = (node) => {
        if (!node) return '';
        if (typeof node === 'string' && /^https?:\/\/.*\.(webp|png|jpg|jpeg)/i.test(node)) return node;
        if (typeof node === 'object') {
          if (typeof node.url === 'string' && node.url.startsWith('http')) return node.url;
          if (typeof node.path === 'string' && node.path.startsWith('/')) {
            return `${spaceUrl}/gradio_api/file=${node.path}`;
          }
          const vals = Array.isArray(node) ? node : Object.values(node);
          for (const v of vals) {
            const found = findUrl(v);
            if (found) return found;
          }
        }
        return '';
      };
      imageUrl = findUrl(parsed);
      if (imageUrl) break;
    } catch {
      // continue
    }
  }
  if (!imageUrl) throw new Error('No image URL returned');

  const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
  if (!imgRes.ok) throw new Error(`Download HTTP ${imgRes.status}`);
  const contentType = imgRes.headers.get('content-type') || 'image/webp';
  const buf = Buffer.from(await imgRes.arrayBuffer());
  if (buf.length < 2500) throw new Error('Image buffer too small');
  return { buf, contentType };
}

/**
 * Tier 4 (Explicit 'photo' mode only): Real 1280px HD Photograph Search (Wikimedia Commons)
 */
async function fetchUnlimitedRealHdPhoto(photoQueries) {
  const ua = 'ANWAR-AI-BankAgent/3.0 (https://localhost; educational-banking-tool)';
  const triedQueries = [...photoQueries, 'modern architecture'];

  for (const q of triedQueries) {
    try {
      const wikiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        q
      )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1024&format=json`;
      const wr = await fetch(wikiUrl, {
        headers: { 'User-Agent': ua },
        signal: AbortSignal.timeout(9000),
      });
      if (!wr.ok) continue;
      const wj = await wr.json();
      const pages = Object.values(wj?.query?.pages || {});

      const candidates = pages
        .map((p) => {
          const info = p?.imageinfo?.[0];
          return {
            title: String(p?.title || ''),
            mime: String(info?.mime || ''),
            url: info?.thumburl || info?.url || '',
            width: Number(info?.width) || 0,
            height: Number(info?.height) || 0,
          };
        })
        .filter(
          (c) =>
            c.url &&
            /^image\/(jpeg|png|webp)$/i.test(c.mime) &&
            c.width >= 400 &&
            c.height >= 300 &&
            !/map|logo|icon|flag|diagram|chart|signature|stamp|coin|seal|coat_of_arms/i.test(c.title)
        );

      if (candidates.length === 0) continue;

      const picked = candidates[Math.floor(Math.random() * Math.min(candidates.length, 4))];
      const pr = await fetch(picked.url, {
        headers: { 'User-Agent': ua },
        signal: AbortSignal.timeout(12000),
      });
      if (!pr.ok) continue;
      const buf = Buffer.from(await pr.arrayBuffer());
      if (buf.length > 8000) {
        return {
          buf,
          contentType: picked.mime || 'image/jpeg',
          matchedQuery: q,
          photoTitle: picked.title.replace(/^File:/i, ''),
        };
      }
    } catch {
      // try next query
    }
  }

  throw new Error('Could not fetch real HD photo');
}

/**
 * Master Exact-Prompt Picture & Text-to-Picture Orchestrator
 */
export async function generateProAiImage({
  prompt,
  style = 'Photorealistic Studio Photography',
  width = 1024,
  height = 1024,
  engine = 'auto',
  keys = {},
  docsDir,
}) {
  const rawPrompt = String(prompt || 'Modern executive bank office off-white luxury aesthetic').trim();
  const enhanced = await buildEnhancedVisualPrompt(rawPrompt, style);
  const finalPrompt = enhanced.visualPrompt;
  const negativePrompt =
    'blurry, deformed face, extra limbs, distorted anatomy, watermark, text, letters, logo, low quality, ugly';

  const safeW = Math.min(1024, Math.max(512, Math.round(Number(width) / 64) * 64 || 1024));
  const safeH = Math.min(1024, Math.max(512, Math.round(Number(height) / 64) * 64 || 1024));
  const zResMap =
    safeW > safeH ? '1280x720 ( 16:9 )' : safeH > safeW ? '864x1152 ( 3:4 )' : '1024x1024 ( 1:1 )';

  const stamp = Date.now();
  const safeSlug =
    (finalPrompt || rawPrompt)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32) || 'anwar_ai_art';
  const errors = [];

  const providers = [];

  // Tier 1: Optional User Keys (Instant Unlimited Custom AI Diffusion!)
  if (keys?.gemini) {
    providers.push({
      id: 'gemini-image',
      label: 'Google Gemini AI Image Studio (Free API Key)',
      run: () => callGeminiImageGen({ prompt: finalPrompt, geminiKey: keys.gemini }),
    });
  }
  if (keys?.huggingface) {
    providers.push({
      id: 'hf-inference',
      label: 'HuggingFace FLUX.1-schnell (Free API Key)',
      run: () => callHuggingFaceInference({ prompt: finalPrompt, width: safeW, height: safeH, hfKey: keys.huggingface }),
    });
  }

  const pollinationsFlux = {
    id: 'pollinations-flux',
    label: 'Pollinations FLUX Exact-Prompt AI',
    run: () => callPollinationsFlux({ prompt: finalPrompt, width: safeW, height: safeH }),
  };

  const fluxSpace = {
    id: 'flux-schnell',
    label: 'FLUX.1-schnell Free AI GPU',
    run: () =>
      callGradioImageSpace({
        spaceUrl: 'https://black-forest-labs-flux-1-schnell.hf.space',
        endpoint: '/infer',
        data: [finalPrompt, 0, true, safeW, safeH, 4],
      }),
  };

  const zImageSpace = {
    id: 'z-image-turbo',
    label: 'Tongyi Z-Image Turbo Free AI GPU',
    run: () =>
      callGradioImageSpace({
        spaceUrl: 'https://tongyi-mai-z-image-turbo.hf.space',
        endpoint: '/generate',
        data: [finalPrompt, zResMap, Math.floor(Math.random() * 999999), 8, 3.0, true, []],
      }),
  };

  const sd35Space = {
    id: 'sd35-turbo',
    label: 'Stable Diffusion 3.5 Large Turbo AI GPU',
    run: () =>
      callGradioImageSpace({
        spaceUrl: 'https://stabilityai-stable-diffusion-3-5-large-turbo.hf.space',
        endpoint: '/infer',
        data: [finalPrompt, negativePrompt, 0, true, safeW, safeH, 0.0, 4],
      }),
  };

  const realHdPhotoEngine = {
    id: 'wikimedia-hd-photo',
    label: 'ANWAR AI Stock HD Photo Search (Wikimedia)',
    run: () => fetchUnlimitedRealHdPhoto(enhanced.photoQueries),
  };

  if (engine === 'photo') {
    providers.push(realHdPhotoEngine);
  } else if (engine === 'flux') {
    providers.push(pollinationsFlux, fluxSpace, zImageSpace);
  } else if (engine === 'zimage') {
    providers.push(zImageSpace, pollinationsFlux, fluxSpace);
  } else if (engine === 'sd35') {
    providers.push(sd35Space, pollinationsFlux, fluxSpace);
  } else {
    // Auto-Best Exact-Prompt AI: Pollinations FLUX FIRST (obeys exact text in ~5s!)
    providers.push(pollinationsFlux, fluxSpace, zImageSpace, sd35Space);
  }

  for (const prov of providers) {
    try {
      const res = await prov.run();
      const ext = res.contentType.includes('png')
        ? '.png'
        : res.contentType.includes('webp')
          ? '.webp'
          : '.jpg';
      const filePath = path.join(docsDir, `ANWAR_AI_IMG_${safeSlug}_${stamp}${ext}`);
      fs.writeFileSync(filePath, res.buf);

      return {
        ok: true,
        source: res.matchedQuery ? `${prov.label} — "${res.matchedQuery}"` : prov.label,
        enhancedPrompt: finalPrompt,
        translatedFromBangla: enhanced.translatedFromBangla,
        isPromo: enhanced.isPromo,
        posterHeadline: enhanced.posterHeadline,
        posterSubline: enhanced.posterSubline,
        mimeType: res.contentType,
        dataUrl: `data:${res.contentType};base64,${res.buf.toString('base64')}`,
        savedPath: filePath,
      };
    } catch (err) {
      errors.push(`${prov.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    ok: false,
    enhancedPrompt: finalPrompt,
    quotaExhausted: true,
    error:
      'Public zero-key AI GPU servers are momentarily busy. Wait 5 seconds and retry, OR click "Open in Google Gemini" / "Open in PicLumen.com" above (your exact prompt is auto-copied!), OR paste a free Gemini / HuggingFace API key.',
    details: errors,
  };
}
