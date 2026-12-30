const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";
const FALLBACK_GROQ_MODELS = ["llama-3.1-8b-instant"];

export class GroqError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "GroqError";
    this.status = status;
  }
}

export function hasGroqKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);
}

export function getGroqModel(): string {
  return process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
}

function modelCandidates(): string[] {
  return Array.from(new Set([getGroqModel(), ...FALLBACK_GROQ_MODELS]));
}

interface GroqChatInput {
  system: string;
  user: string;
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Calls the Groq OpenAI-compatible chat completions endpoint and returns the
 * assistant text. The API key stays on the server and is never sent to clients.
 * If the configured model is unavailable, one known free fallback model is tried.
 */
export async function groqChatCompletion({
  system,
  user,
  json = false,
  temperature = 0.4,
  maxTokens = 1400,
}: GroqChatInput): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new GroqError("GROQ_API_KEY is not configured on the server.", 503);
  }

  let modelStatus = 502;
  let modelDetail = "";

  for (const model of modelCandidates()) {
    let response: Response;
    try {
      response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          temperature,
          max_tokens: maxTokens,
          ...(json ? { response_format: { type: "json_object" } } : {}),
        }),
        signal: AbortSignal.timeout(45_000),
        cache: "no-store",
      });
    } catch (error) {
      const timedOut = error instanceof Error && /abort|timeout/i.test(error.name + " " + error.message);
      throw new GroqError(timedOut ? "Groq API request timed out." : "Groq API network error.", timedOut ? 504 : 502);
    }

    if (response.ok) {
      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return text;
      modelStatus = 502;
      modelDetail = ": the model returned an empty response";
      continue;
    }

    let detail = "";
    try {
      const errorBody = (await response.json()) as { error?: { message?: string } };
      detail = errorBody.error?.message ? `: ${errorBody.error.message.slice(0, 200)}` : "";
    } catch {
      // Ignore non-JSON error bodies.
    }

    if (response.status === 429) {
      throw new GroqError(`Groq API rate limit reached${detail}`, 429);
    }
    if (response.status === 401 || response.status === 403) {
      throw new GroqError(`Groq API rejected the API key (${response.status})${detail}`, 401);
    }

    const lower = detail.toLowerCase();
    const modelProblem =
      response.status === 404 ||
      (response.status === 400 &&
        (lower.includes("model") || lower.includes("does not exist") || lower.includes("decommission")));

    if (modelProblem) {
      modelStatus = 404;
      modelDetail = detail;
      continue;
    }

    throw new GroqError(`Groq API request failed (${response.status})${detail}`, 502);
  }

  throw new GroqError(`No configured Groq model is available${modelDetail}`, modelStatus);
}

/** Converts Groq failures into safe, user-facing status codes and messages. */
export function describeGroqError(error: unknown): { status: number; message: string } {
  if (error instanceof GroqError) {
    if (error.status === 429) {
      return {
        status: 429,
        message: "The free Groq AI limit is busy or reached. Please wait about a minute and try again.",
      };
    }
    if (error.status === 404) {
      return {
        status: 502,
        message:
          "The configured AI model is not available on Groq. Set GROQ_MODEL to a supported model and redeploy.",
      };
    }
    if (error.status === 504) {
      return { status: 504, message: "The AI service took too long to answer. Please try again." };
    }
    if (error.status === 503) {
      return {
        status: 503,
        message: "The AI Study Assistant needs a server-side GROQ_API_KEY. Add it in your project environment variables and redeploy.",
      };
    }
    if (error.status === 401) {
      return {
        status: 503,
        message: "The AI service key is not valid. Check GROQ_API_KEY in the server environment and redeploy.",
      };
    }
  }
  return { status: 502, message: "Unable to generate an AI response right now. Please try again in a moment." };
}
