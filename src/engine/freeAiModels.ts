export type FreeAiProvider =
  | 'auto-free'
  | 'ollama'
  | 'pollinations'
  | 'openrouter'
  | 'gemini'
  | 'groq'
  | 'deepseek'
  | 'moonshot'
  | 'github'
  | 'huggingface'
  | 'builtin';

export interface FreeAiModelOption {
  id: string;
  label: string;
  group: 'Zero-Key Instant Free' | 'DeepSeek Free' | 'Google Gemini Free' | 'Kimi (Moonshot) Free' | 'Llama / Qwen / Mistral Free';
  provider: FreeAiProvider;
  modelId: string;
  requiresKey: boolean;
  keyField?: keyof FreeAiApiKeys;
  badge: string;
}

export interface FreeAiApiKeys {
  openrouter: string;
  gemini: string;
  groq: string;
  deepseek: string;
  moonshot: string;
  github: string;
  huggingface: string;
}

export const EMPTY_FREE_AI_KEYS: FreeAiApiKeys = {
  openrouter: '',
  gemini: '',
  groq: '',
  deepseek: '',
  moonshot: '',
  github: '',
  huggingface: '',
};

export interface OllamaModelInfo {
  name: string;
  size: number;
  parameterSize: string;
}

export interface FreeAiServerDiscovery {
  ollamaOnline: boolean;
  ollamaModels: OllamaModelInfo[];
  pollinationsAvailable: boolean;
}

export const FREE_AI_MODEL_CATALOG: FreeAiModelOption[] = [
  // Zero-Key Instant Free (Work immediately with ZERO API key!)
  {
    id: 'auto-free',
    label: 'Auto-Free Smart AI (Best Live Free Server)',
    group: 'Zero-Key Instant Free',
    provider: 'auto-free',
    modelId: 'auto',
    requiresKey: false,
    badge: 'NO KEY • AUTO',
  },
  {
    id: 'ollama-auto',
    label: 'Local Ollama (100% Free Unlimited on Your PC)',
    group: 'Zero-Key Instant Free',
    provider: 'ollama',
    modelId: 'auto',
    requiresKey: false,
    badge: 'NO KEY • PRIVATE',
  },
  {
    id: 'pollinations-free',
    label: 'Pollinations Free Public Cloud AI',
    group: 'Zero-Key Instant Free',
    provider: 'pollinations',
    modelId: 'openai-fast',
    requiresKey: false,
    badge: 'NO KEY • CLOUD',
  },
  {
    id: 'builtin-offline',
    label: 'AegisDesk Offline Banking Engine (Instant)',
    group: 'Zero-Key Instant Free',
    provider: 'builtin',
    modelId: 'aegis-banking-v2',
    requiresKey: false,
    badge: 'OFFLINE',
  },

  // DeepSeek Free Models
  {
    id: 'or-deepseek-r1',
    label: 'DeepSeek R1 Reasoning (OpenRouter Free)',
    group: 'DeepSeek Free',
    provider: 'openrouter',
    modelId: 'deepseek/deepseek-r1:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'DEEPSEEK FREE',
  },
  {
    id: 'or-deepseek-v3',
    label: 'DeepSeek V3 Chat (OpenRouter Free)',
    group: 'DeepSeek Free',
    provider: 'openrouter',
    modelId: 'deepseek/deepseek-chat-v3-0324:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'DEEPSEEK FREE',
  },
  {
    id: 'groq-deepseek-r1',
    label: 'DeepSeek R1 Distill 70B (Groq Free Fast)',
    group: 'DeepSeek Free',
    provider: 'groq',
    modelId: 'deepseek-r1-distill-llama-70b',
    requiresKey: true,
    keyField: 'groq',
    badge: 'GROQ FREE',
  },
  {
    id: 'deepseek-direct',
    label: 'DeepSeek Chat Direct Server',
    group: 'DeepSeek Free',
    provider: 'deepseek',
    modelId: 'deepseek-chat',
    requiresKey: true,
    keyField: 'deepseek',
    badge: 'DIRECT',
  },

  // Google Gemini & Gemma Free Tier
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Google Free Tier)',
    group: 'Google Gemini Free',
    provider: 'gemini',
    modelId: 'gemini-2.5-flash',
    requiresKey: true,
    keyField: 'gemini',
    badge: 'GEMINI FREE',
  },
  {
    id: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash (Google Free Tier)',
    group: 'Google Gemini Free',
    provider: 'gemini',
    modelId: 'gemini-2.0-flash',
    requiresKey: true,
    keyField: 'gemini',
    badge: 'GEMINI FREE',
  },
  {
    id: 'or-gemma-3',
    label: 'Google Gemma 3 27B (OpenRouter Free)',
    group: 'Google Gemini Free',
    provider: 'openrouter',
    modelId: 'google/gemma-3-27b-it:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'GEMMA FREE',
  },

  // Kimi / Moonshot AI Free Models (Kimi K2 / Kimi 3)
  {
    id: 'or-kimi-k2',
    label: 'Kimi K2 / Kimi 3 (OpenRouter Free)',
    group: 'Kimi (Moonshot) Free',
    provider: 'openrouter',
    modelId: 'moonshotai/kimi-k2:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'KIMI FREE',
  },
  {
    id: 'groq-kimi-k2',
    label: 'Kimi K2 / Kimi 3 Ultra-Fast (Groq Free)',
    group: 'Kimi (Moonshot) Free',
    provider: 'groq',
    modelId: 'moonshotai/kimi-k2-instruct',
    requiresKey: true,
    keyField: 'groq',
    badge: 'KIMI GROQ',
  },
  {
    id: 'moonshot-kimi-direct',
    label: 'Kimi Moonshot Direct Server',
    group: 'Kimi (Moonshot) Free',
    provider: 'moonshot',
    modelId: 'kimi-k2-0711-preview',
    requiresKey: true,
    keyField: 'moonshot',
    badge: 'KIMI DIRECT',
  },

  // Meta Llama, Qwen 3, Mistral & GitHub Free
  {
    id: 'groq-llama-3.3',
    label: 'Meta Llama 3.3 70B Versatile (Groq Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'groq',
    modelId: 'llama-3.3-70b-versatile',
    requiresKey: true,
    keyField: 'groq',
    badge: 'LLAMA FREE',
  },
  {
    id: 'or-llama-4',
    label: 'Meta Llama 4 Maverick (OpenRouter Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'openrouter',
    modelId: 'meta-llama/llama-4-maverick:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'LLAMA 4 FREE',
  },
  {
    id: 'or-qwen3',
    label: 'Qwen 3 235B (OpenRouter Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'openrouter',
    modelId: 'qwen/qwen3-235b-a22b:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'QWEN 3 FREE',
  },
  {
    id: 'or-mistral',
    label: 'Mistral Small 3.1 24B (OpenRouter Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'openrouter',
    modelId: 'mistralai/mistral-small-3.1-24b-instruct:free',
    requiresKey: true,
    keyField: 'openrouter',
    badge: 'MISTRAL FREE',
  },
  {
    id: 'github-gpt4o-mini',
    label: 'GPT-4o-mini (GitHub Models Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'github',
    modelId: 'gpt-4o-mini',
    requiresKey: true,
    keyField: 'github',
    badge: 'GITHUB FREE',
  },
  {
    id: 'hf-qwen-72b',
    label: 'Qwen 2.5 72B (HuggingFace Router Free)',
    group: 'Llama / Qwen / Mistral Free',
    provider: 'huggingface',
    modelId: 'Qwen/Qwen2.5-72B-Instruct',
    requiresKey: true,
    keyField: 'huggingface',
    badge: 'HF FREE',
  },
];

export async function discoverFreeAiServers(): Promise<FreeAiServerDiscovery> {
  try {
    const res = await fetch('/api/ai/models');
    if (!res.ok) throw new Error('status');
    const data = await res.json();
    return {
      ollamaOnline: Boolean(data.ollamaOnline),
      ollamaModels: Array.isArray(data.ollamaModels) ? data.ollamaModels : [],
      pollinationsAvailable: Boolean(data.pollinationsAvailable),
    };
  } catch {
    // GitHub Pages / Direct browser discovery: check local Ollama directly
    let ollamaOnline = false;
    let ollamaModels: OllamaModelInfo[] = [];
    try {
      const oRes = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1800) });
      if (oRes.ok) {
        const oData = await oRes.json();
        ollamaOnline = true;
        ollamaModels = Array.isArray(oData.models)
          ? oData.models.map((m: { name?: string; size?: number; details?: { parameter_size?: string } }) => ({
              name: m.name || 'local-model',
              size: m.size || 0,
              parameterSize: m.details?.parameter_size || '',
            }))
          : [];
      }
    } catch {
      // Ollama not reachable from browser
    }
    return {
      ollamaOnline,
      ollamaModels,
      pollinationsAvailable: true,
    };
  }
}

export interface StripSymbolOptions {
  preserveExcelFormulas?: boolean;
  allowSocialMediaSymbols?: boolean;
}

/**
 * Detects whether a prompt or tool selection explicitly requests Social Media content.
 * Only Social Media content is permitted to contain emojis, hashtags (#), and decorative symbols;
 * all other content is treated as Official Usage and stripped of symbols.
 */
export function isSocialMediaContentRequest(text: string): boolean {
  const src = String(text || '');
  return /\b(social\s*media|facebook\s*(?:post|ad|caption|page)?|instagram|linkedin\s*(?:post|caption)?|twitter|x\s*post|tiktok|youtube\s*(?:caption|description|post|shorts)|reels|hashtags?|promotional\s*copy|social\s*post)\b|সোশ্যাল\s*মিডিয়া|ফেসবুক\s*পোস্ট|ইনস্টাগ্রাম|হ্যাশট্যাগ/i.test(
    src
  );
}

/**
 * Sanitizes AI-generated text:
 * - Official mode (default): strips Markdown (#, *, **, _, ~, `, |, >), decorative bullets/arrows/stars,
 *   horizontal dividers (---, ===), standalone @, and ALL emojis/pictographs.
 *   Preserves genuine email addresses, dates (2026-12-24), BDT (/-), currency ($10,000), and Excel (=) formulas.
 * - Social Media mode (allowSocialMediaSymbols=true): keeps hashtags (#), emojis, and social symbols.
 */
export function stripUnwantedSymbols(
  raw: string,
  preserveExcelOrOpts: boolean | StripSymbolOptions = false
): string {
  if (!raw) return '';
  const opts: StripSymbolOptions =
    typeof preserveExcelOrOpts === 'boolean'
      ? { preserveExcelFormulas: preserveExcelOrOpts, allowSocialMediaSymbols: false }
      : preserveExcelOrOpts;
  const preserveExcelFormulas = Boolean(opts.preserveExcelFormulas);
  const allowSocialMediaSymbols = Boolean(opts.allowSocialMediaSymbols);

  let text = String(raw);
  // Always strip code-fence wrappers so output never shows ```markdown or ```
  text = text.replace(/```[a-zA-Z0-9_-]*\r?\n?/g, '').replace(/```/g, '');

  if (allowSocialMediaSymbols) {
    // Social Media Content: keep hashtags, emojis, and social symbols; only trim trailing whitespace
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }

  // Official Content Mode: ZERO Markdown, ZERO decorative symbols, ZERO emojis
  text = text.replace(/`([^`\n]+)`/g, '$1').replace(/`/g, '');

  const lines = text.split(/\r?\n/).map((line) => {
    const trimmed = line.trim();
    if (preserveExcelFormulas && /^=/.test(trimmed)) {
      return line;
    }
    if (/^[-_*=|]{3,}\s*$/.test(trimmed)) {
      return '';
    }
    if (/^\|[\s|:-]+\|$/.test(trimmed)) {
      return '';
    }
    let cleaned = line;
    cleaned = cleaned.replace(/^\s*#{1,6}\s*/g, '');
    cleaned = cleaned.replace(/\s+#{1,6}\s+/g, ' ');
    cleaned = cleaned.replace(/#/g, '');
    cleaned = cleaned.replace(/^\s*[-*+•▪▫◦▹▸►❖✔✓➜➤★☆◆◇●○]+\s+/g, '');
    cleaned = cleaned.replace(/^\s*>+\s?/g, '');
    cleaned = cleaned.replace(/\*\*\*([^*]+)\*\*\*/g, '$1');
    cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');
    cleaned = cleaned.replace(/\*([^*\n]+)\*/g, '$1');
    cleaned = cleaned.replace(/__([^_]+)__/g, '$1');
    cleaned = cleaned.replace(/~~([^~]+)~~/g, '$1');
    cleaned = cleaned.replace(/[*~^|]/g, '');
    cleaned = cleaned.replace(/[•▪▫◦▹▸►❖✔✓✘✕✖✚➤➜➔➡➢➣▲▼◆◇●○■□★☆※]+/gu, '');
    cleaned = cleaned.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '');
    // Preserve valid emails (user@domain.com) while removing stray @ tags
    cleaned = cleaned.replace(/(^|\s)@(?=\S)/g, '$1');
    cleaned = cleaned.replace(/\s{2,}/g, ' ');
    return cleaned.trimEnd();
  });
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function splitBilingualResponse(
  raw: string,
  opts: StripSymbolOptions = {}
): { en: string; bn: string } {
  const txt = String(raw || '').trim();
  const bnMatch = txt.match(/(?:\n|\r|^)(?:BN|বাংলা)[:\s-]+([\s\S]+)/i);
  const enMatch = txt.match(/EN[:\s-]+([\s\S]*?)(?=(?:\n|\r)(?:BN|বাংলা)[:\s-]|$)/i);
  if (enMatch && bnMatch) {
    return {
      en: stripUnwantedSymbols(enMatch[1].trim(), opts),
      bn: stripUnwantedSymbols(bnMatch[1].trim(), opts),
    };
  }
  const clean = stripUnwantedSymbols(txt, opts);
  return { en: clean, bn: clean };
}

async function callBrowserOpenAi(
  endpoint: string,
  apiKey: string,
  model: string,
  prompt: string,
  systemPrompt: string,
  extraHeaders: Record<string, string> = {}
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    signal: AbortSignal.timeout(22000),
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response');
  return content;
}

async function runBrowserUnlimitedAiCascade(params: {
  selectedModel: FreeAiModelOption;
  prompt: string;
  systemPrompt?: string;
  keys: FreeAiApiKeys;
  imageBase64?: string;
  imageMimeType?: string;
  allowSocialMediaSymbols?: boolean;
}): Promise<{
  ok: boolean;
  en?: string;
  bn?: string;
  provider?: string;
  model?: string;
  fallbackNote?: string | null;
  error?: string;
}> {
  const allowSocial =
    params.allowSocialMediaSymbols ?? isSocialMediaContentRequest(params.prompt);
  const baseSys =
    params.systemPrompt ||
    'You are ANWAR AI, a helpful bilingual (English and Bangla) banking & AI automation assistant.';
  const formatDirective = allowSocial
    ? 'SOCIAL MEDIA FORMAT RULE: This is Social Media content, so you may include engaging social media hashtags (#), clean emojis, and expressive symbols where helpful.'
    : 'STRICT OFFICIAL DOCUMENT RULE: This output is for OFFICIAL usage. Write pure, clean, formal plain text ONLY. Do NOT include ANY symbols, Markdown, or emojis — NO #, ##, *, **, _, ~, |, ---, bullet symbols, arrows, checkmarks, or emojis. Use plain headings and normal paragraphs or numbered steps (1., 2., 3.).';
  const sys = `${baseSys} ${formatDirective}`;
  const { keys } = params;

  type CandidateFn = () => Promise<{ content: string; provider: string; model: string }>;
  const chain: CandidateFn[] = [];

  const pushGemini = (mId: string, lbl: string) => {
    if (!keys.gemini) return;
    chain.push(async () => {
      const parts: Array<Record<string, unknown>> = [{ text: `${sys}\n\nRequest: ${params.prompt}` }];
      if (params.imageBase64) {
        parts.push({ inlineData: { mimeType: params.imageMimeType || 'image/jpeg', data: params.imageBase64 } });
      }
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mId)}:generateContent?key=${encodeURIComponent(keys.gemini)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(22000),
          body: JSON.stringify({ contents: [{ parts }] }),
        }
      );
      if (!r.ok) throw new Error(`Gemini HTTP ${r.status}`);
      const d = await r.json();
      const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!txt) throw new Error('Empty Gemini reply');
      return { content: txt, provider: 'gemini', model: lbl };
    });
  };

  const pushOpenRouter = (mId: string, lbl: string) => {
    if (!keys.openrouter) return;
    chain.push(async () => ({
      content: await callBrowserOpenAi(
        'https://openrouter.ai/api/v1/chat/completions',
        keys.openrouter,
        mId,
        params.prompt,
        sys,
        { 'HTTP-Referer': window.location.origin, 'X-Title': 'ANWAR AI Portal' }
      ),
      provider: 'openrouter',
      model: lbl,
    }));
  };

  const pushGroq = (mId: string, lbl: string) => {
    if (!keys.groq) return;
    chain.push(async () => ({
      content: await callBrowserOpenAi(
        'https://api.groq.com/openai/v1/chat/completions',
        keys.groq,
        mId,
        params.prompt,
        sys
      ),
      provider: 'groq',
      model: lbl,
    }));
  };

  // Respect explicit selection first, then auto-takeover through EVERY remaining free AI!
  if (params.selectedModel.provider === 'gemini') pushGemini(params.selectedModel.modelId, params.selectedModel.label);
  if (params.selectedModel.provider === 'openrouter') pushOpenRouter(params.selectedModel.modelId, params.selectedModel.label);
  if (params.selectedModel.provider === 'groq') pushGroq(params.selectedModel.modelId, params.selectedModel.label);
  if (params.selectedModel.provider === 'deepseek' && keys.deepseek) {
    chain.push(async () => ({
      content: await callBrowserOpenAi('https://api.deepseek.com/chat/completions', keys.deepseek, params.selectedModel.modelId, params.prompt, sys),
      provider: 'deepseek',
      model: params.selectedModel.label,
    }));
  }
  if (params.selectedModel.provider === 'moonshot' && keys.moonshot) {
    chain.push(async () => ({
      content: await callBrowserOpenAi('https://api.moonshot.ai/v1/chat/completions', keys.moonshot, params.selectedModel.modelId, params.prompt, sys),
      provider: 'moonshot',
      model: params.selectedModel.label,
    }));
  }

  // Full unlimited failover chain (Gemini -> DeepSeek -> Kimi 3 -> Qwen 3 -> Llama 4 -> Groq -> Direct -> Local Ollama -> Pollinations Cloud)
  pushGemini('gemini-2.5-flash', 'Gemini 2.5 Flash (Free)');
  pushGemini('gemini-2.0-flash', 'Gemini 2.0 Flash (Free)');
  pushOpenRouter('deepseek/deepseek-r1:free', 'DeepSeek R1 (OpenRouter Free)');
  pushOpenRouter('deepseek/deepseek-chat-v3-0324:free', 'DeepSeek V3 (OpenRouter Free)');
  pushOpenRouter('moonshotai/kimi-k2:free', 'Kimi K2 / Kimi 3 (OpenRouter Free)');
  pushOpenRouter('qwen/qwen3-235b-a22b:free', 'Qwen 3 235B (OpenRouter Free)');
  pushOpenRouter('meta-llama/llama-4-maverick:free', 'Llama 4 Maverick (OpenRouter Free)');
  pushOpenRouter('google/gemma-3-27b-it:free', 'Gemma 3 27B (OpenRouter Free)');
  pushGroq('moonshotai/kimi-k2-instruct', 'Kimi K2 / Kimi 3 (Groq Free)');
  pushGroq('deepseek-r1-distill-llama-70b', 'DeepSeek R1 70B (Groq Free)');
  pushGroq('llama-3.3-70b-versatile', 'Llama 3.3 70B (Groq Free)');

  // Local Ollama on PC
  chain.push(async () => {
    const tRes = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(2000) });
    if (!tRes.ok) throw new Error('Ollama offline');
    const tData = await tRes.json();
    const modelName = tData?.models?.[0]?.name;
    if (!modelName) throw new Error('No Ollama model');
    const cRes = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: modelName,
        stream: false,
        messages: [{ role: 'system', content: sys }, { role: 'user', content: params.prompt }],
      }),
    });
    if (!cRes.ok) throw new Error(`Ollama ${cRes.status}`);
    const cData = await cRes.json();
    const content = cData?.message?.content;
    if (!content) throw new Error('Empty Ollama');
    return { content, provider: 'ollama', model: `Ollama (${modelName})` };
  });

  // Zero-Key Pollinations Multi-Model Fallback
  for (const pm of ['openai-fast', 'openai', 'deepseek-reasoning', 'mistral']) {
    chain.push(async () => ({
      content: await callBrowserOpenAi('https://text.pollinations.ai/openai', '', pm, params.prompt, sys),
      provider: 'pollinations',
      model: `Pollinations Free (${pm})`,
    }));
  }

  let attempts = 0;
  let lastErr = '';
  for (const runCandidate of chain) {
    attempts++;
    try {
      const out = await runCandidate();
      const split = splitBilingualResponse(out.content, { allowSocialMediaSymbols: allowSocial });
      return {
        ok: true,
        en: split.en,
        bn: split.bn,
        provider: out.provider,
        model: out.model,
        fallbackNote:
          attempts > 1 && params.selectedModel.provider !== 'auto-free'
            ? `Primary AI unavailable or limit reached — auto-switched seamlessly to ${out.model}.`
            : null,
      };
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
    }
  }
  return { ok: false, error: lastErr || 'All cloud AI models offline — using built-in banking engine.' };
}

export async function queryFreeAiServer(params: {
  selectedModel: FreeAiModelOption;
  prompt: string;
  systemPrompt?: string;
  keys: FreeAiApiKeys;
  imageBase64?: string;
  imageMimeType?: string;
  allowSocialMediaSymbols?: boolean;
}): Promise<{
  ok: boolean;
  en?: string;
  bn?: string;
  provider?: string;
  model?: string;
  fallbackNote?: string | null;
  error?: string;
}> {
  if (params.selectedModel.provider === 'builtin') {
    return { ok: false, error: 'builtin-mode' };
  }
  const allowSocial =
    params.allowSocialMediaSymbols ?? isSocialMediaContentRequest(params.prompt);
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: params.selectedModel.provider,
        modelId: params.selectedModel.modelId,
        prompt: params.prompt,
        systemPrompt: params.systemPrompt,
        keys: params.keys,
        imageBase64: params.imageBase64,
        imageMimeType: params.imageMimeType,
        allowSocialMediaSymbols: allowSocial,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.ok) {
        return {
          ...json,
          en: json.en ? stripUnwantedSymbols(json.en, { allowSocialMediaSymbols: allowSocial }) : json.en,
          bn: json.bn ? stripUnwantedSymbols(json.bn, { allowSocialMediaSymbols: allowSocial }) : json.bn,
        };
      }
    }
  } catch {
    // Fall through to direct browser multi-AI cascade (GitHub Pages / Static / Mobile)
  }

  return runBrowserUnlimitedAiCascade({ ...params, allowSocialMediaSymbols: allowSocial });
}
