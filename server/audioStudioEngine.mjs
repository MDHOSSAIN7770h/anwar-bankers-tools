// ============================================================================
// ANWAR AI — BANK AI AGENT
// Multi-Agent Collaborative Text-to-Audio Studio Engine (v2.0 Pro)
// Agent 1: Smart Per-Sentence Language & Script Director (Bangla BD/IN + English)
// Agent 2: Fast AI Script Polisher (Gemini / Groq / Ollama / Pollinations + Instant Studio Normalizer)
// Agent 3: Intelligent Sentence & Dual-Avatar Chunk Orchestrator (True Female + Male Dialogue)
// Agent 4: Parallel Microsoft Edge Neural TTS + Multi-Voice Failover + Google Cloud MP3 + Offline SAPI
// Agent 5: Clean MP3 Frame Mastering (ID3/Xing Stripping) & Permanent Drive E:\ Archival
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const execFileAsync = promisify(execFile);

const VOICE_CHAINS = {
  'bn-BD:female': ['bn-BD-NabanitaNeural', 'bn-IN-TanishaaNeural', 'bn-BD-PradeepNeural'],
  'bn-BD:male': ['bn-BD-PradeepNeural', 'bn-IN-BashkarNeural', 'bn-BD-NabanitaNeural'],
  'bn-IN:female': ['bn-IN-TanishaaNeural', 'bn-BD-NabanitaNeural', 'bn-IN-BashkarNeural'],
  'bn-IN:male': ['bn-IN-BashkarNeural', 'bn-BD-PradeepNeural', 'bn-IN-TanishaaNeural'],
  'en-US:female': ['en-US-AriaNeural', 'en-GB-SoniaNeural', 'en-US-JennyNeural'],
  'en-US:male': ['en-US-GuyNeural', 'en-GB-RyanNeural', 'en-US-ChristopherNeural'],
};

const chunkCache = new Map();

/**
 * Detect primary locale for a full text or individual sentence.
 * Automatically prevents Bangla voice from reading pure English text (or vice-versa).
 */
export function detectScriptLocale(text, requestedLocale = 'auto') {
  const str = String(text || '');
  const bnChars = (str.match(/[\u0980-\u09FF]/g) || []).length;
  const enChars = (str.match(/[A-Za-z]/g) || []).length;

  // Contains meaningful Bangla script -> must use Bangla voice
  if (bnChars >= 3 && bnChars >= enChars * 0.28) {
    if (requestedLocale === 'bn-IN') return { locale: 'bn-IN', autoSwitched: false };
    return {
      locale: 'bn-BD',
      autoSwitched: requestedLocale === 'en-US',
    };
  }

  // Pure English text with zero Bangla chars -> use English voice so pronunciation is crisp
  if (bnChars === 0 && enChars >= 6) {
    if (requestedLocale === 'bn-BD' || requestedLocale === 'bn-IN') {
      return { locale: 'en-US', autoSwitched: true };
    }
    return { locale: 'en-US', autoSwitched: false };
  }

  if (requestedLocale === 'auto') {
    return { locale: bnChars >= 2 ? 'bn-BD' : 'en-US', autoSwitched: false };
  }
  const safe = requestedLocale === 'bn-IN' || requestedLocale === 'en-US' ? requestedLocale : 'bn-BD';
  return { locale: safe, autoSwitched: false };
}

/**
 * Clean spoken-word normalizer (locale-aware: NEVER injects Bengali `।` into English!)
 */
export function normalizeSpeechText(text, locale = 'bn-BD') {
  const isBangla = String(locale).startsWith('bn');
  const lineBreakSep = isBangla ? '। ' : '. ';

  let s = String(text || '')
    .replace(/https?:\/\/[^\s)]+/gi, '')
    .replace(/\|[-:\s|]+\|/g, ' ')
    .replace(/[*#`_~>]+/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n+/g, lineBreakSep)
    .replace(/E:\\AegisDesk-Data\\?[a-zA-Z0-9_\\.-]*/gi, isBangla ? 'ড্রাইভ ই ডেটা ফোল্ডারে' : 'Drive E data folder')
    .replace(/Drive E:\\?/gi, isBangla ? 'ড্রাইভ ই' : 'Drive E');

  if (isBangla) {
    s = s
      .replace(/\bNOC\b/gi, 'এনওসি')
      .replace(/\bEID\b/gi, 'ইআইডি')
      .replace(/\bNID\b/gi, 'এনআইডি')
      .replace(/\bKYC\b/gi, 'কেওয়াইসি')
      .replace(/\be-KYC\b/gi, 'ই-কেওয়াইসি')
      .replace(/\bUCP\b/gi, 'ইউসিপি')
      .replace(/\bFERA\b/gi, 'ফেরা')
      .replace(/\bBFIU\b/gi, 'বিএফআইইউ')
      .replace(/\bAML\b/gi, 'এএমএল')
      .replace(/\bHITL\b/gi, 'মানব অনুমোদন কিউ')
      .replace(/\bLC\b/g, 'এলসি')
      .replace(/\bFDR\b/gi, 'এফডিআর')
      .replace(/\bDPS\b/gi, 'ডিপিএস')
      .replace(/\bSME\b/gi, 'এসএমই')
      .replace(/\bBDT\b/gi, 'টাকা')
      .replace(/\bAI\b/g, 'এআই')
      .replace(/[\/\\|]+/g, ', ')
      .replace(/।\s*।+/g, '।')
      .replace(/\.\s*।/g, '।');
  } else {
    s = s
      .replace(/[\/\\|]+/g, ', ')
      .replace(/\.\s*\.+/g, '.')
      .replace(/,\s*,+/g, ',');
  }

  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Split text into sentences or length-bounded speech segments.
 * In Dual-Voice Mode, splits per sentence (or mid-clause for a single sentence)
 * so BOTH Female and Male Neural Avatars genuinely alternate!
 */
function splitIntoChunks(text, { maxChars = 320, dualVoiceMode = false } = {}) {
  const sentences = text
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (dualVoiceMode) {
    // If only 1 sentence, split cleanly at a comma/clause/midpoint so both voices speak!
    if (sentences.length === 1 && sentences[0].length > 36) {
      const only = sentences[0];
      const clauseParts = only
        .split(/(?<=[,;:\-—])\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (clauseParts.length >= 2) {
        const mid = Math.ceil(clauseParts.length / 2);
        return [
          clauseParts.slice(0, mid).join(' ').trim(),
          clauseParts.slice(mid).join(' ').trim(),
        ].filter(Boolean);
      }
      const words = only.split(/\s+/);
      if (words.length >= 6) {
        const mid = Math.ceil(words.length / 2);
        return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
      }
    }

    // Keep each sentence its own segment (sub-splitting only if > maxChars)
    const dualChunks = [];
    for (const sent of sentences) {
      if (sent.length <= maxChars) {
        dualChunks.push(sent);
      } else {
        const words = sent.split(/\s+/);
        let part = '';
        for (const w of words) {
          if ((part + ' ' + w).trim().length > maxChars && part) {
            dualChunks.push(part.trim());
            part = w;
          } else {
            part = (part + ' ' + w).trim();
          }
        }
        if (part) dualChunks.push(part.trim());
      }
    }
    return dualChunks.length > 0 ? dualChunks : [text.slice(0, maxChars)];
  }

  // Standard single-voice mode: group sentences up to maxChars for natural flow & fast parallel synthesis
  const chunks = [];
  let current = '';

  for (const sent of sentences) {
    if (sent.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sent.split(/\s+/);
      let part = '';
      for (const w of words) {
        if ((part + ' ' + w).trim().length > maxChars && part) {
          chunks.push(part.trim());
          part = w;
        } else {
          part = (part + ' ' + w).trim();
        }
      }
      if (part) chunks.push(part.trim());
    } else if ((current + ' ' + sent).trim().length > maxChars && current) {
      chunks.push(current.trim());
      current = sent;
    } else {
      current = (current + ' ' + sent).trim();
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [text.slice(0, maxChars)];
}

/**
 * Strip ID3v2 leading tag, ID3v1 trailing tag, and Xing/Info VBR header frame from an MP3 buffer
 * so multi-chunk concatenated MP3 files report exact full duration and seek cleanly in Chrome/Mobile!
 */
function stripMp3Metadata(buf, keepLeadingMeta = false) {
  if (!Buffer.isBuffer(buf) || buf.length < 16) return buf;
  let start = 0;
  let end = buf.length;

  // Strip ID3v2 header at start if present ("ID3")
  if (!keepLeadingMeta && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const tagSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    const nextPos = 10 + tagSize;
    if (nextPos < end) start = nextPos;
  }

  // Strip trailing ID3v1 tag ("TAG" 128 bytes from end)
  if (end - start > 128 && buf[end - 128] === 0x54 && buf[end - 127] === 0x41 && buf[end - 126] === 0x47) {
    end -= 128;
  }

  // Advance to first valid MPEG audio frame sync (0xFF followed by 0xE0..0xFF)
  while (start + 2 < end && !(buf[start] === 0xff && (buf[start + 1] & 0xe0) === 0xe0)) {
    start++;
  }

  // If chunk > 0 starts with a silent Xing/Info VBR frame, skip that single frame so Chrome doesn't misread duration
  if (!keepLeadingMeta && start + 48 < end) {
    const headSlice = buf.subarray(start, Math.min(end, start + 64)).toString('ascii');
    if (headSlice.includes('Xing') || headSlice.includes('Info') || headSlice.includes('LAME')) {
      // Find next MPEG sync byte after the info frame
      let nextSync = start + 4;
      while (nextSync + 2 < end) {
        if (buf[nextSync] === 0xff && (buf[nextSync + 1] & 0xe0) === 0xe0 && buf[nextSync + 1] === buf[start + 1]) {
          start = nextSync;
          break;
        }
        nextSync++;
      }
    }
  }

  return buf.subarray(start, end);
}

/**
 * Join multiple MP3 segment buffers cleanly into one valid continuous MP3 file
 */
function concatCleanMp3Buffers(buffers) {
  if (!buffers.length) return Buffer.alloc(0);
  if (buffers.length === 1) return buffers[0];
  const cleaned = buffers.map((b, idx) => stripMp3Metadata(b, idx === 0));
  return Buffer.concat(cleaned);
}

/**
 * Agent 4A: Microsoft Edge Neural TTS single-voice attempt with crisp timeout (8.5s)
 */
async function tryEdgeVoice(chunkText, voiceName, rate = 1.0, timeoutMs = 8500) {
  const ratePct = Math.round((Math.max(0.75, Math.min(1.35, Number(rate) || 1.0)) - 1.0) * 100);
  const rateStr = `${ratePct >= 0 ? '+' : ''}${ratePct}%`;
  const key = `edge|${voiceName}|${rateStr}|${chunkText}`;
  if (chunkCache.has(key)) return chunkCache.get(key);

  const tts = new MsEdgeTTS();
  await Promise.race([
    tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${voiceName} metadata timed out`)), 4500)),
  ]);

  const { audioStream } = tts.toStream(chunkText, { rate: rateStr });

  const buf = await new Promise((resolve, reject) => {
    const parts = [];
    const timer = setTimeout(() => {
      try {
        audioStream.destroy();
      } catch {
        // ignore
      }
      reject(new Error(`${voiceName} timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    audioStream.on('data', (c) => parts.push(c));
    audioStream.on('end', () => {
      clearTimeout(timer);
      const out = Buffer.concat(parts);
      if (out.length < 300) reject(new Error(`${voiceName} returned empty audio`));
      else resolve(out);
    });
    audioStream.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  if (chunkCache.size > 120) {
    chunkCache.delete(chunkCache.keys().next().value);
  }
  chunkCache.set(key, buf);
  return buf;
}

/**
 * Agent 4B: Google Cloud Free TTS Failover (Hard 6s timeout per sub-chunk!)
 */
async function tryGoogleTtsFallback(chunkText, locale) {
  const tl = locale.startsWith('bn') ? 'bn' : 'en';
  const subChunks = splitIntoChunks(chunkText, { maxChars: 170, dualVoiceMode: false });
  const buffers = [];

  for (const sub of subChunks) {
    const key = `gtts|${tl}|${sub}`;
    if (chunkCache.has(key)) {
      buffers.push(chunkCache.get(key));
      continue;
    }
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(sub)}`;
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://translate.google.com/',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) throw new Error(`Google TTS HTTP ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 300) throw new Error('Google TTS returned empty audio');
    chunkCache.set(key, b);
    buffers.push(b);
  }

  return concatCleanMp3Buffers(buffers);
}

/**
 * Agent 4C: Offline Windows SAPI Fallback (only if both Edge Neural and Google Cloud are completely offline)
 */
async function tryWindowsSapiOfflineFallback(chunkText, gender, exportsDir) {
  if (process.platform !== 'win32') throw new Error('Offline SAPI only available on Windows');
  const tmpWav = path.join(exportsDir || process.cwd(), `_sapi_tmp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.wav`);
  const safeText = chunkText.replace(/'/g, "''").slice(0, 600);
  const psScript = `
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$v = $s.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Gender -eq '${gender === 'male' ? 'Male' : 'Female'}' } | Select-Object -First 1
if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }
$s.SetOutputToWaveFile('${tmpWav.replace(/'/g, "''")}')
$s.Speak('${safeText}')
$s.Dispose()
`;
  try {
    await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], { timeout: 10000 });
    const wavBuf = fs.readFileSync(tmpWav);
    fs.unlinkSync(tmpWav);
    if (wavBuf.length < 400) throw new Error('Windows SAPI returned empty WAV');
    return wavBuf;
  } catch (err) {
    try {
      if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
    } catch {
      // ignore
    }
    throw err;
  }
}

/**
 * Synthesize one segment via Edge Neural Chain -> Google Cloud Failover -> Windows Offline SAPI
 */
async function synthesizeChunkCollaborative({ chunkText, locale, gender, rate, exportsDir }) {
  const safeGender = gender === 'male' ? 'male' : 'female';
  const chain = VOICE_CHAINS[`${locale}:${safeGender}`] || VOICE_CHAINS['bn-BD:female'];
  const attempts = [];

  for (const voiceName of chain) {
    try {
      const buf = await tryEdgeVoice(chunkText, voiceName, rate, 8500);
      return { buf, mimeType: 'audio/mpeg', ext: 'mp3', engine: 'Microsoft Edge Neural TTS', voiceName };
    } catch (err) {
      attempts.push(`${voiceName}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Tier 2: Google Cloud Native Bangla/English MP3
  try {
    const gBuf = await tryGoogleTtsFallback(chunkText, locale);
    return {
      buf: gBuf,
      mimeType: 'audio/mpeg',
      ext: 'mp3',
      engine: 'Google Cloud Neural Failover TTS',
      voiceName: locale.startsWith('bn') ? 'Google-Bangla-MP3' : 'Google-English-MP3',
      failoverNotes: attempts,
    };
  } catch (err) {
    attempts.push(`GoogleTTS: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Tier 3: Windows Offline SAPI (WAV)
  const wavBuf = await tryWindowsSapiOfflineFallback(chunkText, safeGender, exportsDir);
  return {
    buf: wavBuf,
    mimeType: 'audio/wav',
    ext: 'wav',
    engine: 'Windows Offline SAPI Voice',
    voiceName: `Windows-SAPI-${safeGender}`,
    failoverNotes: attempts,
  };
}

/**
 * Strip AI conversational preambles ("Here is the polished script:") so the voice never reads meta-text
 */
function cleanAiPolishedOutput(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/^```[\w]*\n?/i, '').replace(/```$/i, '').trim();
  s = s.replace(/^(?:Here(?:'s| is)[^:\n]*:|Polished script:|Final script:|চূড়ান্ত পাঠ্য:|সংশোধিত পাঠ্য:)\s*/i, '').trim();
  s = s.replace(/^["“]|["”]$/g, '').trim();
  return s;
}

/**
 * Agent 2 (Optional): Fast Multi-Model AI Script Director
 * Uses user's Gemini / Groq / OpenRouter keys -> Local Ollama -> Fast Pollinations (4.5s) -> Instant Studio Polisher!
 * NEVER hangs for 25+ seconds!
 */
async function polishScriptWithAiAgent(rawText, locale, keys = {}) {
  const isBn = String(locale).startsWith('bn');
  const prompt = isBn
    ? `নিচের লেখাটি পেশাদার অডিও ভয়েসওভারের জন্য স্পষ্ট, সাবলীল ও শ্রুতিমধুর শুদ্ধ বাংলায় সাজিয়ে দিন। মূল তথ্য ও সংখ্যা অক্ষুণ্ণ রাখুন, কোনো ভূমিকা বা মার্কডাউন লিখবেন না—কেবল চূড়ান্ত পাঠ্য দিন:\n\n${rawText}`
    : `Polish the following text into smooth, natural, studio-ready spoken narration in English. Preserve every fact and number, remove markdown or symbols, and output ONLY the final spoken script with zero preamble:\n\n${rawText}`;

  // 1. User's Google Gemini Free Key (fastest & highest quality Bangla/English)
  if (keys?.gemini) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(keys.gemini)}`;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(6500),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
        }),
      });
      if (r.ok) {
        const d = await r.json();
        const out = cleanAiPolishedOutput(d?.candidates?.[0]?.content?.parts?.[0]?.text || '');
        if (out.length >= 12) return { polished: out, agent: 'Google Gemini 2.5 Flash' };
      }
    } catch {
      // fall through
    }
  }

  // 2. User's Groq Free Key (ultra-fast < 1s!)
  if (keys?.groq) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${keys.groq}` },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.3,
          max_tokens: 700,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (r.ok) {
        const d = await r.json();
        const out = cleanAiPolishedOutput(d?.choices?.[0]?.message?.content || '');
        if (out.length >= 12) return { polished: out, agent: 'Groq Llama 3.3 70B' };
      }
    } catch {
      // fall through
    }
  }

  // 3. Local Ollama (fast check 600ms, 6s generation)
  try {
    const tagsRes = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(600) });
    if (tagsRes.ok) {
      const tags = await tagsRes.json();
      const modelName = tags?.models?.[0]?.name;
      if (modelName) {
        const res = await fetch('http://127.0.0.1:11434/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(7000),
          body: JSON.stringify({
            model: modelName,
            stream: false,
            options: { temperature: 0.3, num_predict: 450 },
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const out = cleanAiPolishedOutput(data?.message?.content || '');
          if (out.length >= 12) return { polished: out, agent: `Local Ollama (${modelName})` };
        }
      }
    }
  } catch {
    // fall through
  }

  // 4. Pollinations Free AI (strict 4.5s timeout so we NEVER stall!)
  try {
    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(4500),
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (res.ok) {
      const text = await res.text();
      if (!text.trim().startsWith('{') && !/payment|quota|error|pollinations/i.test(text.slice(0, 80))) {
        const out = cleanAiPolishedOutput(text);
        if (out.length >= 12) return { polished: out, agent: 'Pollinations Free AI' };
      }
    }
  } catch {
    // fall through
  }

  // 5. Instant Deterministic ANWAR AI Speech Polisher (< 2ms, zero latency!)
  const instantPolished = normalizeSpeechText(rawText, locale);
  return { polished: instantPolished, agent: 'ANWAR AI Instant Speech Polisher' };
}

/**
 * Run async tasks with bounded concurrency (preserves output order!)
 */
async function mapWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current], current);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

/**
 * Quick single-shot TTS for /api/tts (Live Avatar Speaking) with auto-language, parallel chunks & failover
 */
export async function synthesizeQuickAvatarSpeech({ text, locale = 'bn-BD', gender = 'female', rate = 1.0 }) {
  const { locale: detectedLocale } = detectScriptLocale(text, locale);
  const cleaned = normalizeSpeechText(text, detectedLocale).slice(0, 1200);
  if (!cleaned) throw new Error('Empty text for TTS');

  const chunks = splitIntoChunks(cleaned, { maxChars: 340, dualVoiceMode: false });
  const results = await mapWithConcurrency(chunks, 3, (ch) => {
    const segLocale = locale === 'auto' ? detectScriptLocale(ch, 'auto').locale : detectedLocale;
    return synthesizeChunkCollaborative({
      chunkText: ch,
      locale: segLocale,
      gender,
      rate,
    });
  });

  const finalBuffer = concatCleanMp3Buffers(results.map((r) => r.buf));
  return {
    buffer: finalBuffer,
    mimeType: results[0]?.mimeType || 'audio/mpeg',
    voiceName: results[0]?.voiceName || 'ANWAR-Neural',
    locale: detectedLocale,
  };
}

/**
 * Master Multi-Agent Collaborative Audio Studio Pipeline for /api/tools/make-audio
 */
export async function runMultiAgentAudioStudio({
  text,
  locale = 'auto',
  gender = 'female',
  rate = 1.0,
  title = 'audio',
  polishWithAi = false,
  dualVoiceMode = false,
  keys = {},
  exportsDir,
}) {
  const startedAt = Date.now();
  const agentTrace = [];
  const rawInput = String(text || '').trim();
  if (!rawInput) throw new Error('Please enter text or script (or upload a file) to convert into MP3 audio.');

  // Agent 1: Smart Language & Script Detection
  const detected = detectScriptLocale(rawInput, locale);
  const effectiveLocale = detected.locale;
  if (detected.autoSwitched) {
    agentTrace.push(
      `Agent 1 (Language Detector): Auto-switched voice to ${effectiveLocale} to match the script language for crystal-clear pronunciation.`
    );
  } else {
    agentTrace.push(
      `Agent 1 (Language Detector): Active voice language set to ${effectiveLocale}${locale === 'auto' ? ' (Auto-Detect Bilingual)' : ''}.`
    );
  }

  // Agent 2 (Optional): Fast AI Script Director
  let workingScript = rawInput;
  let polishAgentLabel = '';
  if (polishWithAi) {
    const polishedRes = await polishScriptWithAiAgent(rawInput, effectiveLocale, keys);
    workingScript = polishedRes.polished;
    polishAgentLabel = polishedRes.agent;
    agentTrace.push(`Agent 2 (AI Script Director — ${polishedRes.agent}): Refined script cleanly for spoken audio delivery.`);
  }

  // Agent 3: Normalize & Split (True Sentence-Level Alternation in Dual-Voice Mode!)
  const normalized = normalizeSpeechText(workingScript, effectiveLocale).slice(0, 4800);
  const chunks = splitIntoChunks(normalized, {
    maxChars: dualVoiceMode ? 260 : 340,
    dualVoiceMode,
  });
  agentTrace.push(
    `Agent 3 (Chunking Orchestrator): Prepared ${chunks.length} ${dualVoiceMode ? 'dual-avatar alternating' : 'studio'} speech segment(s) (${normalized.length} chars).`
  );

  // Agent 4: Parallel Collaborative Neural Voice Synthesis (Concurrency = 3 for 3x faster generation!)
  const segResults = await mapWithConcurrency(chunks, 3, async (chunkText, i) => {
    const segGender = dualVoiceMode
      ? i % 2 === 0
        ? 'female'
        : 'male'
      : gender === 'male'
        ? 'male'
        : 'female';

    // Per-sentence language detection when Auto-Detect is enabled (handles mixed Bangla + English seamlessly!)
    const segLocale =
      locale === 'auto' ? detectScriptLocale(chunkText, 'auto').locale : effectiveLocale;

    const res = await synthesizeChunkCollaborative({
      chunkText,
      locale: segLocale,
      gender: segGender,
      rate,
      exportsDir,
    });
    return {
      ...res,
      index: i + 1,
      gender: segGender,
      locale: segLocale,
      preview: chunkText.slice(0, 80),
    };
  });

  const allMp3 = segResults.every((r) => r.ext === 'mp3');
  const finalExt = allMp3 ? 'mp3' : segResults[0]?.ext || 'mp3';
  const finalMime = allMp3 ? 'audio/mpeg' : segResults[0]?.mimeType || 'audio/mpeg';
  const finalBuffer = allMp3
    ? concatCleanMp3Buffers(segResults.map((r) => r.buf))
    : Buffer.concat(segResults.map((r) => r.buf));

  const voicesUsed = Array.from(new Set(segResults.map((r) => r.voiceName)));
  const enginesUsed = Array.from(new Set(segResults.map((r) => r.engine)));
  const voiceSummary = voicesUsed.join(' + ');
  const engineSummary = enginesUsed.join(' + ');

  // Accurate duration estimate for 48kbps mono MP3 (~6000 bytes/sec)
  const durationEstimateSec = Math.max(1, Math.round(finalBuffer.length / 6000));
  const elapsedMs = Date.now() - startedAt;

  agentTrace.push(
    `Agent 4 (Parallel Voice Synthesis — ${engineSummary}): Synthesized ${chunks.length} segment(s) in ${(elapsedMs / 1000).toFixed(1)}s using ${voiceSummary} (${Math.round(finalBuffer.length / 1024)} KB, ~${durationEstimateSec}s).`
  );

  // Agent 5: Permanent Drive E:\ Archival + Clean HTTP Range-Streamable Filename
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeTitle =
    String(title || 'audio')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 24) || 'voice';
  const fileName = `ANWAR_AI_AUDIO_${safeTitle}_${stamp}.${finalExt}`;
  const mp3Path = path.join(exportsDir, fileName);
  fs.writeFileSync(mp3Path, finalBuffer);

  const audioUrl = `/api/audio/file/${encodeURIComponent(fileName)}`;
  const downloadUrl = `/api/cabinet/download?folder=exports&name=${encodeURIComponent(fileName)}`;
  agentTrace.push(`Agent 5 (Drive E:\\ Archival & Streaming): Saved mastered ${finalExt.toUpperCase()} permanently to ${mp3Path}.`);

  return {
    ok: true,
    fileName,
    audioUrl,
    downloadUrl,
    mimeType: finalMime,
    voiceName: voiceSummary,
    voicesUsed,
    engineUsed: engineSummary,
    detectedLocale: effectiveLocale,
    autoSwitchedLanguage: detected.autoSwitched,
    dualVoiceActive: dualVoiceMode && voicesUsed.length >= 2,
    polishedScript: polishWithAi ? workingScript : undefined,
    polishAgent: polishAgentLabel || undefined,
    chunkCount: chunks.length,
    durationEstimateSec,
    elapsedMs,
    segmentPlan: segResults.map((s) => ({
      index: s.index,
      gender: s.gender,
      locale: s.locale,
      voiceName: s.voiceName,
      preview: s.preview,
    })),
    agentTrace,
    savedPath: mp3Path,
    sizeBytes: finalBuffer.length,
    // Keep small inline dataUrl only if <= 280KB as secondary fallback, while frontend prefers fast HTTP Range audioUrl!
    dataUrl: finalBuffer.length <= 280_000 ? `data:${finalMime};base64,${finalBuffer.toString('base64')}` : undefined,
  };
}
