import { DeskCategory, RiskLevel } from '../types/banking';
import { ExternalStorageStatus } from './externalStorage';
import { FreeAiApiKeys, FreeAiModelOption } from './freeAiModels';
import { MultimodalAttachment } from './proBankingBrain';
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
}): Promise<{
  ok: boolean;
  result?: CompletedJobPayload;
  status?: ExternalStorageStatus;
  error?: string;
}> {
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

    if (!res.ok) {
      return { ok: false, error: `Job executor HTTP ${res.status}` };
    }

    const data = await res.json();
    if (!data.ok || !data.job) {
      return { ok: false, error: data.error || 'Job execution failed' };
    }

    const job: CompletedJobPayload = {
      id: `JOB-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      instruction: params.instruction,
      usedModel: data.usedModel || params.selectedModel.label,
      deliverablePath: data.deliverablePath,
      webSearched: Boolean(data.webSearched || data.job?.webSearched),
      webQuery: data.webQuery || data.job?.webQuery,
      webReferences: data.webReferences || data.job?.webReferences || [],
      attachmentNames: params.attachments.map((a) => a.name),
      ...data.job,
    };

    return {
      ok: true,
      result: job,
      status: data.status,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}
