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
    return {
      ollamaOnline: false,
      ollamaModels: [],
      pollinationsAvailable: false,
    };
  }
}

export async function queryFreeAiServer(params: {
  selectedModel: FreeAiModelOption;
  prompt: string;
  systemPrompt?: string;
  keys: FreeAiApiKeys;
  imageBase64?: string;
  imageMimeType?: string;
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
      }),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}
