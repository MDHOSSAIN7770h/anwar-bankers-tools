// ============================================================================
// ANWAR AI — BANK AI AGENT
// Dedicated Pro Study Content & Hand-Note Generation Engine
// Returns PURE, CLEAN, WELL-STRUCTURED MARKDOWN (Zero JSON escaping bugs,
// Zero literal "\n" artifacts, Real Tables, Exam Callouts & Verified Web Citations)
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { buildDomainTrainingPrompt } from './bankingKnowledge.mjs';
import { searchLiveInternet } from './webSearchEngine.mjs';

/**
 * Aggressively cleans any stray literal `\n`, `\\n`, code fences, or accidental JSON wrappers
 * so the study note ALWAYS renders with crisp real line breaks, headings, bullets, and tables.
 */
export function normalizeStudyMarkdown(raw) {
  let text = String(raw || '').trim();

  // Strip surrounding markdown code fences
  text = text.replace(/^```(?:markdown|md|json|text)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();

  // If a model accidentally returned JSON, unwrap deliverableContent or content cleanly
  if (text.startsWith('{') && /"(?:deliverableContent|content|note|body)"\s*:/i.test(text)) {
    try {
      const parsed = JSON.parse(text);
      text = String(parsed.deliverableContent || parsed.content || parsed.note || parsed.body || text);
    } catch {
      const m = text.match(/"(?:deliverableContent|content|note|body)"\s*:\s*"([\s\S]*?)"\s*(?:,|\})/);
      if (m?.[1]) text = m[1];
    }
  }

  // Convert literal escaped sequences (\n, \r\n, \t, \") into real characters!
  text = text
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '  ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/\r\n/g, '\n');

  // Ensure headings always start on a clean new paragraph
  text = text.replace(/([^\n])\s*(#{1,3}\s+)/g, '$1\n\n$2');

  // Ensure markdown tables have clean line breaks between rows if collapsed inline
  text = text.replace(/\|\s*\|\s*(?=[A-Za-z0-9\u0980-\u09FF-])/g, '|\n| ');

  // Normalize excessive blank lines
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return text;
}

const MODE_SYSTEM_GUIDES = {
  note: `Write a publication-grade, crystal-clear **STUDY NOTE** structured with these exact clean Markdown sections:
# [Clear Topic Title]

## 1. Executive Overview & Definition
- Concise 3–4 line conceptual definition and real-world relevance.

## 2. Key Concepts & Core Framework
- Organize into clean bullet points with **Bold Key Terms** followed by crisp explanations.

## 3. Practical Rules, Procedures & Formulas / Regulatory Basis
- Numbered step-by-step points or exact articles/sections/ratios.

## 4. Comparison Table (Key Distinctions)
- Include a clean Markdown comparison table (\`| Feature | ... | ... |\`).

## 5. Practical Example / Case Illustration
- A concrete, realistic banking or academic example.

## 6. Important Exam Questions & Model Answers (Q&A)
- 4–5 high-yield exam questions with sharp, complete answers.

## 7. Quick Revision Checklist
- 5 bullet takeaways for rapid last-minute review.`,

  'hand-note': `Write an ultra-clean, exam-ready **HAND NOTE** (the kind top-scoring students & bankers revise from right before an exam). Use this exact crisp structure:
# [Topic Title] — Exam Hand Note

## 1. One-Line Core Meaning
- **Definition:** 1–2 razor-sharp sentences easy to memorize word-for-word.

## 2. Must-Know Key Points (High-Yield)
- 6–8 concise numbered points with **Bold Keywords** at the start of each line.

## 3. Key Rules, Limits, Sections & Formulas
- Exact figures, days, percentages, or legal/regulatory articles in crisp bullets.

## 4. Quick Comparison Table
- Clean Markdown table comparing this concept with its closest counterpart.

## 5. Memory Trick / Mnemonic
- **Memory Hook:** An easy acronym or recall framework to remember all points in the exam hall.

## 6. Common Exam Traps & Caution Notes
- **Exam Caution:** 4–5 crisp bullet points warning against classic mistakes students make.

## 7. Rapid-Fire 5-Line Final Recall
- 5 ultra-short summary bullets.`,

  summary: `Write a crisp, high-density **1-PAGE EXECUTIVE SUMMARY**:
# [Topic Title] — Executive Summary

## TL;DR (Core Essence)
- One tight 3–4 sentence summary capturing the full picture.

## Top 10 Key Takeaways
1. **Point 1:** ... (up to 10 crisp numbered takeaways)

## Quick Facts & Comparison Table
- Clean Markdown table of key metrics, rules, or comparisons.

## Final Conclusion
- 2–3 authoritative closing sentences.`,

  'doc-file': `Write a formal, publication-ready **WORD DOCUMENT (.DOC) / ASSIGNMENT / REPORT**:
# [Formal Document Title]

## Abstract / Executive Summary
- Clear formal abstract summarizing scope and purpose.

## 1. Introduction & Background
- Formal academic/institutional context.

## 2. Detailed Analysis & Core Provisions
- Well-organized subsections (### 2.1, ### 2.2, ### 2.3) with crisp paragraphs and bullet points.

## 3. Comparative Matrix / Key Data Table
- Clean Markdown table.

## 4. Practical Implications & Recommendations
- Actionable numbered points.

## 5. Conclusion
- Formal closing summary.`,

  'pdf-sheet': `Write a clean, print-ready **A4 PDF STUDY HANDOUT**:
# [Topic Title] — Printable Study Sheet

## Core Concept Summary
- Crisp overview box content.

## Essential Study Points
- Clean structured headings and bullet points with **Bold Terms**.

## Key Glossary & Definitions
- Clean Markdown table (\`| Term | Definition |\`).

## Self-Test Practice Quiz (MCQs + Short Questions)
- 5 MCQs (with Answer Key at the bottom) + 3 Short Exam Questions.`,

  'picture-to-text': `You are performing **PICTURE TO TEXT (OCR) + STRUCTURED STUDY NOTE**:
# Extracted Text & Clean Study Note

## 1. Clean Extracted Text (OCR Transcription)
- Reproduce all text, headings, numbers, and tables cleanly from the uploaded image/file.

## 2. Structured Study Hand Note
- Reorganize the extracted content into clean bullet points with **Bold Key Terms**.

## 3. Quick Summary & Exam Takeaways
- 5 crisp takeaways from the page.`,
};

export async function generateProStudyMaterial({
  topic = '',
  mode = 'note',
  outputLang = 'en',
  studyLevel = 'Banking Diploma / Professional Exam',
  attachments = [],
  provider = 'auto-free',
  modelId = 'auto',
  keys = {},
  webSearchEnabled = true,
  exportsDir,
}) {
  const cleanTopic = String(topic || '').trim();

  // Extract text snippets & first image from any uploaded book page / PDF / file
  const fileExcerpts = [];
  let firstImage = null;
  for (const att of attachments) {
    if (att.extractedTextSnippet) {
      fileExcerpts.push(`File "${att.name}":\n${String(att.extractedTextSnippet).slice(0, 2200)}`);
    }
    if (!firstImage && att.base64Data && String(att.mimeType || '').startsWith('image/')) {
      const b64 = String(att.base64Data).includes(';base64,')
        ? String(att.base64Data).split(';base64,')[1]
        : String(att.base64Data);
      firstImage = { mimeType: att.mimeType, base64: b64 };
    }
  }

  // 1) Run Live Online Web Search FIRST (Wikipedia EN/BN + Crossref Academic DOIs + Google News + Official Portals)
  let webResult = { searched: false, query: '', references: [], contextBlock: '' };
  if (webSearchEnabled && cleanTopic.length >= 2) {
    webResult = await searchLiveInternet(cleanTopic, { maxResults: 6 });
  }

  const domainKnowledge = buildDomainTrainingPrompt(cleanTopic);
  const modeGuide = MODE_SYSTEM_GUIDES[mode] || MODE_SYSTEM_GUIDES.note;

  const langRule =
    outputLang === 'bn'
      ? 'LANGUAGE: Write the ENTIRE study material in crystal-clear, formal, natural Bengali (বাংলা) script (keep key technical terms in English in parentheses where helpful for exams).'
      : outputLang === 'both'
        ? 'LANGUAGE: Write clear English sections paired with concise Bengali (বাংলা) explanations so the learner masters both languages.'
        : 'LANGUAGE: Write the ENTIRE study material in crisp, authoritative, publication-grade English.';

  const systemPrompt = `You are ANWAR AI — an elite Academic Professor, Senior Banking Examiner (JAIBB/AIBB/Bangladesh Bank), and Publication-Grade Study Note Author.${domainKnowledge}

CRITICAL FORMATTING RULES:
1. Output PURE, CLEAN, WELL-STRUCTURED MARKDOWN directly — NEVER wrap your answer in JSON, NEVER output literal "\\n" text, and NEVER wrap the whole note in triple backticks.
2. Put EVERY heading, EVERY bullet point, EVERY numbered item, and EVERY table row on its own real line with generous blank lines between sections.
3. Bold key terms using **Term:** format. Highlight critical warnings with **Exam Caution:** or **Key Rule:**.
4. Make the material deeply accurate, thorough, well-ordered, and genuinely useful for passing exams or professional banking work.
5. ${langRule}

${modeGuide}`;

  const userPrompt = `TOPIC / REQUEST:
${cleanTopic || 'Extract and convert the uploaded study picture/file into a clean, well-organized study note.'}

TARGET ACADEMIC / EXAM LEVEL: ${studyLevel}

${fileExcerpts.length > 0 ? `UPLOADED STUDY FILES:\n${fileExcerpts.join('\n---\n')}\n` : ''}
${webResult.contextBlock ? `VERIFIED LIVE ONLINE SOURCES (use these real facts & cite them naturally):\n${webResult.contextBlock}` : ''}

Produce the complete, beautifully formatted ${mode.toUpperCase()} now in pure clean Markdown (do NOT return JSON):`;

  // 2) Call Free AI Model Chain (User Key -> Ollama Local -> Pollinations Free AI -> Structured Built-in Fallback)
  let rawMarkdown = '';
  let usedModel = 'ANWAR AI Study Engine';

  const callOpenAiStyle = async (endpoint, apiKey, model, extraHeaders = {}) => {
    const headers = { 'Content-Type': 'application/json', ...extraHeaders };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const userContent = firstImage
      ? [
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: `data:${firstImage.mimeType};base64,${firstImage.base64}` } },
        ]
      : userPrompt;
    const r = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(35000),
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        temperature: 0.35,
        max_tokens: 2200,
      }),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    return d?.choices?.[0]?.message?.content || '';
  };

  const callOllama = async (targetModel) => {
    let m = targetModel;
    if (!m || m === 'auto') {
      const tr = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(2000) });
      const td = await tr.json();
      m = td?.models?.[0]?.name;
    }
    if (!m) throw new Error('No Ollama model');
    const r = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        model: m,
        stream: false,
        options: { temperature: 0.35, num_predict: 1800 },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!r.ok) throw new Error(`Ollama HTTP ${r.status}`);
    const d = await r.json();
    return { content: d?.message?.content || '', model: `Local Ollama (${m})` };
  };

  const callPollinations = async () => {
    const r = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!r.ok) throw new Error(`Pollinations HTTP ${r.status}`);
    return await r.text();
  };

  try {
    if (provider === 'openrouter' && keys.openrouter) {
      rawMarkdown = await callOpenAiStyle('https://openrouter.ai/api/v1/chat/completions', keys.openrouter, modelId, {
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'ANWAR AI Study Studio',
      });
      usedModel = `OpenRouter (${modelId})`;
    } else if (provider === 'groq' && keys.groq) {
      rawMarkdown = await callOpenAiStyle('https://api.groq.com/openai/v1/chat/completions', keys.groq, modelId);
      usedModel = `Groq (${modelId})`;
    } else if (provider === 'gemini' && keys.gemini) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(keys.gemini)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: 2400 },
          }),
        }
      );
      if (r.ok) {
        const d = await r.json();
        rawMarkdown = d?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
        usedModel = `Google Gemini (${modelId})`;
      }
    } else if (provider === 'ollama') {
      const o = await callOllama(modelId);
      rawMarkdown = o.content;
      usedModel = o.model;
    }

    // Auto-Free Chain: Pollinations Free Public AI (fast, high-quality markdown) -> Local Ollama
    if (!rawMarkdown || rawMarkdown.length < 80) {
      try {
        rawMarkdown = await callPollinations();
        usedModel = 'Pollinations Free Public AI';
      } catch {
        const o = await callOllama('auto');
        rawMarkdown = o.content;
        usedModel = o.model;
      }
    }
  } catch {
    try {
      const o = await callOllama('auto');
      rawMarkdown = o.content;
      usedModel = o.model;
    } catch {
      rawMarkdown = `# ${cleanTopic || 'Study Note'}\n\n## 1. Overview\n\n${
        webResult.references.length > 0
          ? webResult.references.map((ref) => `- **${ref.title}:** ${ref.snippet}`).join('\n')
          : 'Structured study material generated offline by ANWAR AI.'
      }`;
      usedModel = 'ANWAR AI Study Composer (Offline)';
    }
  }

  let cleanMarkdown = normalizeStudyMarkdown(rawMarkdown);

  // Extract clean title from first H1 heading if present
  let title = cleanTopic.slice(0, 72) || 'ANWAR AI Study Material';
  const h1Match = cleanMarkdown.match(/^#\s+(.+)$/m);
  if (h1Match?.[1]) {
    title = h1Match[1].replace(/\*\*/g, '').trim();
  }

  // Always guarantee a clean Markdown References section inside the note!
  if (webResult.references.length > 0 && !/##\s*References/i.test(cleanMarkdown)) {
    const refsMd =
      '\n\n## References & Verified Online Sources\n\n' +
      webResult.references
        .map((ref, idx) => `${idx + 1}. **${ref.title}** (${ref.domain} • ${ref.sourceType}) — ${ref.url}`)
        .join('\n');
    cleanMarkdown = `${cleanMarkdown.trim()}${refsMd}`;
  }

  // Save permanently to Drive E:\AegisDesk-Data\exports\
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeSlug = title.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 32) || 'study_note';
  const savedPath = path.join(exportsDir, `ANWAR_AI_STUDY_${safeSlug}_${stamp}.md`);
  fs.writeFileSync(savedPath, `${cleanMarkdown}\n`, 'utf8');

  return {
    ok: true,
    title,
    content: cleanMarkdown,
    usedModel,
    savedPath,
    webSearched: webResult.searched,
    webQuery: webResult.query,
    webReferences: webResult.references,
  };
}
