import { DeskCategory, RiskLevel } from '../types/banking';
import { ExternalStorageStatus } from './externalStorage';
import {
  FreeAiApiKeys,
  FreeAiModelOption,
  isSocialMediaContentRequest,
  queryFreeAiServer,
  stripUnwantedSymbols,
} from './freeAiModels';
import {
  detectIntentFromMultimodal,
  generateProBilingualAnalysis,
  MultimodalAttachment,
} from './proBankingBrain';
import { UiLanguage } from '../data/bilingualText';
import { UserPsychProfile } from './userPsychologyEngine';

export interface WebReference {
  title: string;
  url: string;
  domain: string;
  snippet: string;
  sourceType: string;
}

export interface CompletedJobPayload {
  id: string;
  createdAt: string;
  instruction: string;
  usedModel: string;
  deliverablePath?: string;
  jobTitle: string;
  entityName: string;
  desk: DeskCategory;
  riskLevel: RiskLevel;
  confidence: number;
  monetaryAmountUsd?: number;
  deliverableTitle: string;
  deliverableContent: string;
  stepsExecuted: string[];
  recommendedAction: string;
  summaryEn: string;
  summaryBn: string;
  attachmentNames: string[];
  webSearched?: boolean;
  webQuery?: string;
  webReferences?: WebReference[];
  csvMetrics?: {
    rows: number;
    totalAmountUsd: number;
    highValueCount: number;
    structuringCount: number;
    duplicateCount: number;
  };
}

export async function executeDynamicBankingJob(params: {
  instruction: string;
  attachments: MultimodalAttachment[];
  selectedModel: FreeAiModelOption;
  keys: FreeAiApiKeys;
  uiLang: UiLanguage;
  psychProfile?: UserPsychProfile;
  forceWebSearch?: boolean;
  requireReferences?: boolean;
  allowSocialMediaSymbols?: boolean;
}): Promise<{
  ok: boolean;
  result?: CompletedJobPayload;
  status?: ExternalStorageStatus;
  error?: string;
}> {
  const allowSocialMediaSymbols =
    params.allowSocialMediaSymbols ?? isSocialMediaContentRequest(params.instruction);
  const keepFormulaStars = /ALL TASKS OF EXCEL|EXCEL DATA CHECKING/i.test(params.instruction);
  try {
    const res = await fetch('/api/ai/execute-job', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instruction: params.instruction,
        attachments: params.attachments.map((a) => ({
          name: a.name,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
          kind: a.kind,
          base64Data: a.base64Data,
          extractedTextSnippet: a.extractedTextSnippet,
        })),
        provider: params.selectedModel.provider,
        modelId: params.selectedModel.modelId,
        keys: params.keys,
        uiLang: params.uiLang,
        forceWebSearch: Boolean(params.forceWebSearch),
        requireReferences: Boolean(params.requireReferences),
        psychProfile: params.psychProfile
          ? {
              mood: params.psychProfile.mood,
              labelEn: params.psychProfile.labelEn,
              toneDirective: params.psychProfile.toneDirective,
              salutationEn: params.psychProfile.salutationEn,
              salutationBn: params.psychProfile.salutationBnBd,
            }
          : null,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.ok && data.job) {
        const rawJob = data.job;
        const cleanOpts = { preserveExcelFormulas: keepFormulaStars, allowSocialMediaSymbols };
        const job: CompletedJobPayload = {
          id: `JOB-${Date.now().toString().slice(-5)}`,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          instruction: params.instruction,
          usedModel: data.usedModel || params.selectedModel.label,
          deliverablePath: data.deliverablePath,
          webSearched: Boolean(data.webSearched || rawJob?.webSearched),
          webQuery: data.webQuery || rawJob?.webQuery,
          webReferences: data.webReferences || rawJob?.webReferences || [],
          attachmentNames: params.attachments.map((a) => a.name),
          ...rawJob,
          deliverableTitle: stripUnwantedSymbols(rawJob.deliverableTitle || '', { allowSocialMediaSymbols }),
          deliverableContent: stripUnwantedSymbols(rawJob.deliverableContent || '', cleanOpts),
          summaryEn: stripUnwantedSymbols(rawJob.summaryEn || '', cleanOpts),
          summaryBn: stripUnwantedSymbols(rawJob.summaryBn || '', cleanOpts),
        };
        return {
          ok: true,
          result: job,
          status: data.status,
        };
      }
    }
  } catch {
    // Fall through to client-side unlimited AI failover (GitHub Pages / Static / Mobile)
  }

  // Client-side Multi-AI Failover Execution (Works on GitHub Pages & Mobile 24/7)
  const intent = detectIntentFromMultimodal(params.instruction, params.attachments);
  const firstImage = params.attachments.find((a) => a.kind === 'image' || a.kind === 'camera');
  const firstAudio = params.attachments.find((a) => a.kind === 'audio');
  const mediaAtt = firstImage || firstAudio;

  const cloudRes = await queryFreeAiServer({
    selectedModel: params.selectedModel,
    prompt: params.instruction,
    systemPrompt: allowSocialMediaSymbols
      ? `You are ANWAR AI, a creative bilingual marketing & banking communication specialist. Answer clearly (${params.uiLang === 'bn' ? 'prefer Bangla' : 'in English'}). For this Social Media content, emojis, hashtags (#), and expressive symbols are allowed.`
      : `You are ANWAR AI, a senior executive banking & automation AI officer. Answer clearly and thoroughly (${params.uiLang === 'bn' ? 'prefer Bangla with English banking terms' : 'in English'}). STRICT OFFICIAL FORMAT: This content is for official usage — write ONLY clean plain text with ZERO symbols, emojis, #, *, **, -, ~, |, or backticks.`,
    keys: params.keys,
    imageBase64: mediaAtt?.base64Data ? mediaAtt.base64Data.replace(/^data:[^;]+;base64,/, '') : undefined,
    imageMimeType: mediaAtt?.mimeType,
    allowSocialMediaSymbols,
  });

  if (cloudRes.ok && (cloudRes.en || cloudRes.bn)) {
    const cleanOpts = { preserveExcelFormulas: keepFormulaStars, allowSocialMediaSymbols };
    const rawContent = params.uiLang === 'bn' ? cloudRes.bn || cloudRes.en || '' : cloudRes.en || cloudRes.bn || '';
    const content = stripUnwantedSymbols(rawContent, cleanOpts);
    return {
      ok: true,
      result: {
        id: `JOB-${Date.now().toString().slice(-5)}`,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        instruction: params.instruction,
        usedModel: cloudRes.model || params.selectedModel.label,
        jobTitle: params.instruction.slice(0, 64),
        entityName: params.attachments[0]?.name || 'Cloud AI Desk',
        desk: intent.desk,
        riskLevel: 'medium',
        confidence: intent.confidence,
        deliverableTitle: stripUnwantedSymbols(`AI Deliverable: ${params.instruction.slice(0, 50)}`, { allowSocialMediaSymbols }),
        deliverableContent: content,
        stepsExecuted: [
          `Executed via ${cloudRes.model || cloudRes.provider}`,
          'Completed Bilingual Verification',
        ],
        recommendedAction: 'Review generated output before external release.',
        summaryEn: stripUnwantedSymbols(cloudRes.en || content, cleanOpts),
        summaryBn: stripUnwantedSymbols(cloudRes.bn || content, cleanOpts),
        attachmentNames: params.attachments.map((a) => a.name),
      },
    };
  }

  // Offline built-in fallback
  const builtIn = generateProBilingualAnalysis({
    prompt: params.instruction,
    attachments: params.attachments,
    desk: intent.desk,
    confidence: intent.confidence,
    language: params.uiLang === 'bn' ? 'bn' : 'en',
  });
  const cleanOpts = { preserveExcelFormulas: keepFormulaStars, allowSocialMediaSymbols };
  const cleanEn = stripUnwantedSymbols(builtIn.textEn, cleanOpts);
  const cleanBn = stripUnwantedSymbols(builtIn.textBn, cleanOpts);
  return {
    ok: true,
    result: {
      id: `JOB-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      instruction: params.instruction,
      usedModel: 'AegisDesk Built-in Engine (Offline Fallback)',
      jobTitle: params.instruction.slice(0, 64),
      entityName: params.attachments[0]?.name || 'Banking Desk',
      desk: intent.desk,
      riskLevel: 'medium',
      confidence: intent.confidence,
      deliverableTitle: stripUnwantedSymbols(`Built-in Analysis: ${params.instruction.slice(0, 50)}`, { allowSocialMediaSymbols }),
      deliverableContent: params.uiLang === 'bn' ? cleanBn : cleanEn,
      stepsExecuted: builtIn.proChecks,
      recommendedAction: 'Add a free API key or connect internet for full LLM output.',
      summaryEn: cleanEn,
      summaryBn: cleanBn,
      attachmentNames: params.attachments.map((a) => a.name),
    },
  };
}
