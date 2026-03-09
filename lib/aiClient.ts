/**
 * AI client – Phase 3+ (Step 5.1)
 * Provider-agnostic wrapper for advanced checklist generation and problem advice.
 * Uses process.env.AI_PROVIDER and API keys; run in server context (API routes).
 */

import type { ChecklistSection, ChecklistStep } from './checklistTypes';

const DEFAULT_TIMEOUT_MS = 20_000;

export type AIProvider = 'openai' | 'gemini';

export interface AdvancedChecklistParams {
  productQuery: string;
  brand: string;
  basicSections: ChecklistSection[];
}

export interface ProblemStepInput {
  stepId: string;
  title: string;
  category: string;
  notes?: string;
}

export interface ProblemAdviceParams {
  product: string;
  problemSteps: ProblemStepInput[];
}

export interface ProblemAdviceResult {
  adviceSummary: string;
  actions: string[];
}

function getConfig(): { provider: AIProvider; apiKey: string } {
  const provider = (process.env.AI_PROVIDER ?? 'openai').toLowerCase() as AIProvider;
  const apiKey =
    process.env.AI_API_KEY ??
    (provider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY) ??
    '';
  if (!apiKey) {
    throw new Error(
      `Missing API key: set AI_API_KEY or ${provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY'}`
    );
  }
  if (provider !== 'openai' && provider !== 'gemini') {
    throw new Error('AI_PROVIDER must be "openai" or "gemini"');
  }
  return { provider, apiKey };
}

function createTimeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

/** Call OpenAI chat completions and return the assistant message content. */
async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    }),
    signal: createTimeoutSignal(timeoutMs),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error ${res.status}: ${err}`);
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenAI returned no content');
  return content;
}

/** Call Gemini generateContent and return the text. */
async function callGemini(
  apiKey: string,
  prompt: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<string> {
  const model = process.env.GEMINI_MODEL ?? 'gemini-flash-latest';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    }),
    signal: createTimeoutSignal(timeoutMs),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${err}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no text');
  return text;
}

/** Parse AI response into ChecklistSection[]. Tolerates minor JSON issues. */
function parseAdvancedSections(raw: string): ChecklistSection[] {
  const trimmed = raw.trim();
  const jsonStr = trimmed.startsWith('{') ? trimmed : trimmed.replace(/^[\s\S]*?(\{[\s\S]*\})[\s\S]*$/, '$1');
  const parsed = JSON.parse(jsonStr) as { sections?: ChecklistSection[] };
  const sections = Array.isArray(parsed.sections) ? parsed.sections : Array.isArray(parsed) ? parsed : [];
  return sections.map((s) => ({
    id: s.id ?? `ai-${s.title?.toLowerCase().replace(/\s+/g, '-') ?? 'section'}`,
    title: s.title ?? 'Additional checks',
    description: s.description,
    steps: (s.steps ?? []).map((st: ChecklistStep, i: number) => ({
      id: st.id ?? `ai-step-${i}`,
      title: st.title ?? 'Check',
      description: st.description,
      category: (st.category && ['packaging', 'identity', 'hardware', 'accessories', 'camera', 'speaker', 'display', 'battery'].includes(st.category))
        ? st.category
        : 'hardware',
      critical: st.critical,
      source: 'ai' as const,
    })),
  }));
}

/** Parse AI response into ProblemAdviceResult. */
function parseProblemAdvice(raw: string): ProblemAdviceResult {
  const trimmed = raw.trim();
  const jsonStr = trimmed.startsWith('{') ? trimmed : trimmed.replace(/^[\s\S]*?(\{[\s\S]*\})[\s\S]*$/, '$1');
  const parsed = JSON.parse(jsonStr) as { adviceSummary?: string; actions?: string[] };
  return {
    adviceSummary: typeof parsed.adviceSummary === 'string' ? parsed.adviceSummary : '',
    actions: Array.isArray(parsed.actions) ? parsed.actions : [],
  };
}

// --- Prompt templates (Step 5.2) ---

const ADVANCED_CHECKLIST_SYSTEM = `You help buyers verify smartphones during open-box delivery or when buying used (e.g. from OLX, Facebook Marketplace). Your task is to generate a short **advanced** verification checklist: quick, actionable tests the user can do in under 30 seconds per step.

**Context**: The user has already done basic checks (packaging, IMEI, hardware, accessories). Now they want optional deeper checks for: camera, speaker, display, and battery/charging.

**Output**: Valid JSON only, no markdown or extra text.

**JSON schema**:
{
  "sections": [
    {
      "id": "kebab-case-section-id",
      "title": "Section title (e.g. Camera check)",
      "description": "Optional one-line context",
      "steps": [
        {
          "id": "unique-kebab-step-id",
          "title": "One short actionable step",
          "description": "Optional one-line how-to",
          "category": "camera" | "speaker" | "display" | "battery",
          "source": "ai"
        }
      ]
    }
  ]
}

**Rules**: Use only categories: camera, speaker, display, battery. Each step one short sentence. Maximum 4 sections, 2–4 steps per section. Every step must have "source": "ai".

**Example** (iPhone 15 advanced checks):
{
  "sections": [
    { "id": "camera-check", "title": "Camera check", "steps": [{ "id": "camera-photo", "title": "Take a test photo and check for blur or spots", "category": "camera", "source": "ai" }, { "id": "camera-front", "title": "Test front camera for video call clarity", "category": "camera", "source": "ai" }] },
    { "id": "speaker-check", "title": "Speaker check", "steps": [{ "id": "speaker-play", "title": "Play a short video or music and check for distortion", "category": "speaker", "source": "ai" }] },
    { "id": "display-check", "title": "Display check", "steps": [{ "id": "display-dead", "title": "Check for dead pixels or bright spots on a solid colour screen", "category": "display", "source": "ai" }] },
    { "id": "battery-check", "title": "Battery / charging", "steps": [{ "id": "battery-health", "title": "Check battery health in Settings if available", "category": "battery", "source": "ai" }, { "id": "battery-charge", "title": "Confirm charging works with the included cable", "category": "battery", "source": "ai" }] }
  ]
}`;

const ADVANCED_CHECKLIST_USER = (productQuery: string, brand: string) =>
  `Generate an advanced verification checklist for: **${brand} ${productQuery}**.

Include short, actionable tests for:
- **Camera**: e.g. test photo, front camera.
- **Speaker**: e.g. play audio, check for distortion.
- **Display**: e.g. dead pixels, brightness.
- **Battery/charging**: e.g. battery health, charging with cable.

Return only the JSON object with a "sections" array. No markdown, no explanation.`;

const PROBLEM_ADVICE_SYSTEM = `You help buyers who found problems while verifying a smartphone (open-box or used). Given the product name and the list of checks where they reported issues (with optional notes), you give clear next steps.

**Output**: Valid JSON only.
{
  "adviceSummary": "One short paragraph summarizing what they should do (2–3 sentences).",
  "actions": [
    "First actionable step (e.g. Reject delivery and ask for replacement.)",
    "Second step (e.g. Note the issue in writing and take a photo.)",
    "… 3–5 short bullet points in total"
  ]
}

**Rules**: Give 3–5 short, actionable bullet points. Examples: reject delivery, ask delivery agent to note damage, contact seller/support, request replacement, don't accept until resolved. Be concise and practical.`;

const PROBLEM_ADVICE_USER = (product: string, problemSteps: ProblemStepInput[]) =>
  `**Product**: ${product}

**Problems reported** (step, category, optional note):
${problemSteps.map((p) => `- ${p.title} (${p.category})${p.notes ? ` — ${p.notes}` : ''}`).join('\n')}

Provide a short advice summary and 3–5 action items. Return only JSON: { "adviceSummary": "...", "actions": ["...", "..."] }`;

/**
 * Generate additional (advanced) checklist sections for camera, speaker, display, battery.
 * Returns an array of sections with steps; on error throws or returns [] if fallback desired.
 */
export async function generateAdvancedChecklist(
  params: AdvancedChecklistParams,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<ChecklistSection[]> {
  const { provider, apiKey } = getConfig();
  const userPrompt = ADVANCED_CHECKLIST_USER(params.productQuery, params.brand);
  let raw: string;
  try {
    if (provider === 'openai') {
      raw = await callOpenAI(apiKey, ADVANCED_CHECKLIST_SYSTEM, userPrompt, timeoutMs);
    } else {
      raw = await callGemini(apiKey, `${ADVANCED_CHECKLIST_SYSTEM}\n\n${userPrompt}`, timeoutMs);
    }
  } catch (err) {
    throw err;
  }
  return parseAdvancedSections(raw);
}

/**
 * Generate problem advice (summary + action bullets) for the given product and problem steps.
 */
export async function generateProblemAdvice(
  params: ProblemAdviceParams,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<ProblemAdviceResult> {
  const { provider, apiKey } = getConfig();
  const userPrompt = PROBLEM_ADVICE_USER(params.product, params.problemSteps);
  let raw: string;
  try {
    if (provider === 'openai') {
      raw = await callOpenAI(apiKey, PROBLEM_ADVICE_SYSTEM, userPrompt, timeoutMs);
    } else {
      raw = await callGemini(apiKey, `${PROBLEM_ADVICE_SYSTEM}\n\n${userPrompt}`, timeoutMs);
    }
  } catch (err) {
    throw err;
  }
  return parseProblemAdvice(raw);
}
