import { CurriculumValidationError } from "./validate";

// Talks to the AI model (through OpenRouter) and returns JSON that has already
// passed validation.
//
// If the model returns bad JSON, gets cut off, or fails a validation rule, it is
// asked again with the exact problem spelled out. Rate limits and temporary
// provider errors wait and retry. Nothing is returned (or saved) unless the
// result is complete.

// ---------------------------------------------------------------------------
// Settings (read when used, so changing .env.local and restarting is enough)
// ---------------------------------------------------------------------------

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

const apiKey = () => (process.env.OPENROUTER_API_KEY || "").trim();
const model = () => (process.env.CURRICULUM_MODEL || "openai/gpt-oss-120b").trim();
// A full school day of complete lesson guides is long, so allow plenty of room.
const maxTokens = () => Number(process.env.CURRICULUM_MAX_TOKENS) || 32000;
// How long one step may run. The host's time limit (maxDuration) must be higher.
export const stepBudgetMs = () => (Number(process.env.CURRICULUM_STEP_BUDGET_SECONDS) || 285) * 1000;
// "low" keeps the model from spending its token budget on hidden reasoning.
// Set CURRICULUM_REASONING_EFFORT="" to leave the setting out entirely.
const reasoningEffort = () => (process.env.CURRICULUM_REASONING_EFFORT ?? "low").trim();

// Children's details go into these prompts, so by default we only allow
// providers that do not store or train on the data. Set
// CURRICULUM_ALLOW_DATA_COLLECTION=true to turn that restriction off.
const denyDataCollection = () => (process.env.CURRICULUM_ALLOW_DATA_COLLECTION || "").trim().toLowerCase() !== "true";

// Optional: pin the request to specific providers, e.g. "Amazon Bedrock,Nebius".
// Names must match OpenRouter's provider names. Empty means "let OpenRouter pick".
const pinnedProviders = () =>
  (process.env.CURRICULUM_PROVIDERS || "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

const SYSTEM_PROMPT =
  "You are Beaver Den's curriculum generation engine. Return one valid JSON object only, following the requested schema exactly. Write complete, specific, classroom-ready content with no placeholders.";

class RetryableProviderError extends Error {
  constructor(message: string, public retryAfterMs?: number) {
    super(message);
  }
}

export class CurriculumGenerationError extends Error {}

function extractJson(content: string): unknown {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end <= start) throw new CurriculumValidationError("The response contained no JSON object.");
  try {
    return JSON.parse(content.slice(start, end + 1));
  } catch {
    throw new CurriculumValidationError("The response was not valid JSON (it may have been cut off).");
  }
}

export function buildRequestBody(prompt: string, temperature: number) {
  const effort = reasoningEffort();
  const only = pinnedProviders();
  return {
    model: model(),
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature,
    max_tokens: maxTokens(),
    ...(effort ? { reasoning: { effort } } : {}),
    provider: {
      // Only route to providers that honor every setting above (JSON mode, reasoning).
      require_parameters: true,
      ...(denyDataCollection() ? { data_collection: "deny" } : {}),
      ...(only.length ? { only, allow_fallbacks: false } : {}),
    },
  };
}

// ---------------------------------------------------------------------------
// The call to OpenRouter
// ---------------------------------------------------------------------------

async function callModel(prompt: string, temperature: number, timeoutMs: number): Promise<unknown> {
  const key = apiKey();
  if (!key) throw new CurriculumGenerationError("OPENROUTER_API_KEY is not configured.");

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(buildRequestBody(prompt, temperature)),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    // Timeout or network failure: worth another try.
    throw new RetryableProviderError(error instanceof Error ? error.message : "Network error calling the curriculum service.");
  }

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    console.error("Curriculum provider error:", response.status, details.slice(0, 500));
    if (response.status === 401) {
      throw new CurriculumGenerationError("OpenRouter rejected the API key. Check OPENROUTER_API_KEY in your settings.");
    }
    if (response.status === 402) {
      throw new CurriculumGenerationError("OpenRouter says the account is out of credits. Add credits at openrouter.ai, then click Resume.");
    }
    if (response.status === 404) {
      throw new CurriculumGenerationError(
        "OpenRouter has no provider for this model that meets the privacy and feature settings. Check CURRICULUM_MODEL and CURRICULUM_PROVIDERS."
      );
    }
    if (response.status === 408 || response.status === 429 || response.status >= 500) {
      const retryAfter = Number(response.headers.get("retry-after"));
      throw new RetryableProviderError(
        `The curriculum service is busy (status ${response.status}).`,
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : undefined
      );
    }
    throw new CurriculumGenerationError(`The curriculum service rejected the request (status ${response.status}).`);
  }

  const data = await response.json();

  // OpenRouter can answer 200 and still report an upstream failure in the body.
  if (data?.error) {
    const code = Number(data.error.code);
    const message = String(data.error.message || "unknown error");
    console.error("Curriculum provider body error:", code, message.slice(0, 300));
    if (code === 402) {
      throw new CurriculumGenerationError("OpenRouter says the account is out of credits. Add credits at openrouter.ai, then click Resume.");
    }
    if (code === 401 || code === 403) {
      throw new CurriculumGenerationError("OpenRouter refused the request. Check OPENROUTER_API_KEY and your account settings.");
    }
    throw new RetryableProviderError(`The curriculum service reported a problem: ${message.slice(0, 120)}`);
  }

  const choice = data?.choices?.[0];
  const content = choice?.message?.content;

  if (choice?.finish_reason === "length") {
    throw new CurriculumValidationError(
      "The response was cut off before it finished. Keep every required part and every minimum, but write tighter sentences and avoid repeating yourself."
    );
  }
  if (typeof content !== "string" || !content.trim()) {
    throw new CurriculumValidationError("The response was empty.");
  }
  return extractJson(content);
}

// ---------------------------------------------------------------------------
// Readiness check (used by the admin page before it lets anyone click Generate)
// ---------------------------------------------------------------------------

export type ProviderStatus = {
  provider: "openrouter";
  model: string;
  ready: boolean;
  message: string;
};

export async function checkProviderReady(): Promise<ProviderStatus> {
  const ready = Boolean(apiKey());
  return {
    provider: "openrouter",
    model: model(),
    ready,
    message: ready ? `Ready. Using ${model()} through OpenRouter.` : "OPENROUTER_API_KEY is not configured in the server settings.",
  };
}

// ---------------------------------------------------------------------------
// The retry loop
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateValidated<T>(options: {
  buildPrompt: (feedback: string | null) => string;
  validate: (raw: unknown) => T;
  label: string;
  temperature?: number;
  // Wall-clock budget for all attempts. The route must stay inside the host's
  // time limit.
  budgetMs?: number;
  maxAttempts?: number;
}): Promise<T> {
  const { buildPrompt, validate, label } = options;
  const temperature = options.temperature ?? 0.5;
  const maxAttempts = options.maxAttempts ?? 3;
  const deadline = Date.now() + (options.budgetMs ?? stepBudgetMs());

  let feedback: string | null = null;
  let lastError = "unknown error";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 25_000) break;

    try {
      const prompt = buildPrompt(feedback);
      const raw = await callModel(prompt, temperature, remaining - 5_000);
      return validate(raw);
    } catch (error) {
      if (error instanceof CurriculumGenerationError) throw error;

      if (error instanceof CurriculumValidationError) {
        lastError = error.message;
        feedback = error.message;
        console.warn(`[curriculum] ${label} attempt ${attempt} failed validation: ${error.message}`);
        continue;
      }

      if (error instanceof RetryableProviderError) {
        lastError = error.message;
        console.warn(`[curriculum] ${label} attempt ${attempt} provider issue: ${error.message}`);
        const wait = Math.min(error.retryAfterMs ?? 4_000 * attempt, 30_000);
        if (deadline - Date.now() > wait + 30_000) await sleep(wait);
        continue;
      }

      throw error;
    }
  }

  throw new CurriculumGenerationError(`${label} could not be completed: ${lastError} Progress so far is saved; click Resume to try this step again.`);
}
