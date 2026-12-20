chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Cloud path — now cancellable too: the fetch carries an AbortController signal so a
  // CANCEL message mid-flight stops it instead of wasting the backend call - PreYem
  if (message.type === "SUMMARIZE") {
    activeAbort = new AbortController();
    const cloudAbort = activeAbort;
    fetch(message.backendUrl + "/summarize", {
      method: "POST",
      signal: cloudAbort.signal,
      headers: {
        "Content-Type": "application/json",
        "extension-frontend-key": "reddit-summary-yem0417",
      },
      body: JSON.stringify(message.data),
    })
      .then((response) => response.json())
      .then((json) => sendResponse({ ok: true, summary: json }))
      .catch((error) => sendResponse({ ok: false, cancelled: error.name === "AbortError" || undefined, error: error.message, kind: error.name === "AbortError" ? undefined : "Backend request failed" }));

    return true;
  }

  // Own-API/local path: request building, the fetch itself, parsing and the one-retry
  // policy all live on this background page, so the request never carries Reddit's
  // origin and the page's CORS can't break the user's endpoint (#18 rework - PreYem)
  if (message.type === "LOCAL_LLM") {
    runCustomLlm(message, sendResponse);
    return true;
  }

  // CANCEL: the user navigated away / closed the tab / retried — abort the in-flight
  // fetch so local servers (Ollama, llama.cpp) stop generating for a response nobody
  // will see, instead of letting the model finish the whole prompt - PreYem
  if (message.type === "CANCEL") {
    if (activeAbort) activeAbort.abort();
    sendResponse({ ok: true, cancelled: true });
    return true;
  }
});

// AbortController of the in-flight fetch (cloud or custom); CANCEL aborts it. callOnce
// re-points it per call so the malformed-JSON retry is cancellable too - PreYem
let activeAbort: AbortController | null = null;

interface LlmSettings {
  mode?: string;
  provider?: string;
  flavor?: string;
  endpoint?: string;
  apiKey?: string;
  model?: string;
  think?: string;
}

// #21 own error shape: status + kind travel on the Error object so the retry policy and
// the error modal can both read them - PreYem
class RequestError extends Error {
  status?: number;
  kind?: string;
}

// LAN fix: an endpoint without a scheme ("localhost:8080/v1") is not a valid fetch URL;
// prepend http:// so stored/legacy settings still produce a usable request URL. Values that
// already carry a scheme:// are left untouched. - PreYem
function normalizeEndpointUrl(value: string | undefined) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) return trimmed;
  return "http://" + trimmed;
}

function endpointBase(settings: LlmSettings) {
  if (settings.mode === "api" && settings.provider !== "other") {
    return settings.provider === "anthropic" ? "https://api.anthropic.com/v1" : "https://api.openai.com/v1";
  }
  return normalizeEndpointUrl(settings.endpoint).replace(/\/+$/, "");
}

function kindOf(settings: LlmSettings) {
  if (settings.mode === "api" && settings.provider === "anthropic") return "anthropic";
  // #26 Phase 2: under Provider -> Other the flavor picks ollama-native vs OpenAI-compat
  if (settings.mode === "api" && settings.provider === "other" && settings.flavor === "ollama") return "ollama";
  return "openai";
}

// Per-kind request shapes: openai-compat /chat/completions, ollama native /api/chat,
// anthropic /v1/messages (x-api-key header). Keys ONLY for user-provided config; the
// cloud extension-frontend-key never travels to custom endpoints - PreYem
function buildRequest(settings: LlmSettings, prompt: string, stripThinking: boolean) {
  const base = endpointBase(settings);
  const kind = kindOf(settings);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let url: string;
  let payload: Record<string, unknown>;

  if (kind === "anthropic") {
    headers["x-api-key"] = settings.apiKey || "";
    headers["anthropic-version"] = "2023-06-01";
    headers["anthropic-dangerous-direct-browser-access"] = "true";
    url = /\/v1$/.test(base) ? base + "/messages" : base + "/v1/messages";
    payload = { model: settings.model, max_tokens: 2048, messages: [{ role: "user", content: prompt }] };
  } else if (kind === "ollama") {
    url = base + "/api/chat";
    // Ollama defaults to streaming NDJSON, which would break response.json() - PreYem
    payload = { model: settings.model, messages: [{ role: "user", content: prompt }], stream: false };
    if (settings.apiKey) headers["Authorization"] = "Bearer " + settings.apiKey;
  } else {
    url = base + "/chat/completions";
    payload = { model: settings.model, messages: [{ role: "user", content: prompt }] };
    if (settings.apiKey) headers["Authorization"] = "Bearer " + settings.apiKey;
  }

  // #19 thinking level values; anything else means "none" - PreYem
const THINK_VALUES = ["none", "low", "medium", "high"];

  // #26: thinking applies to the api:other custom-URL source (the former local source was
  // merged into it). openai-compat servers take reasoning_effort (off = "none" +
  // chat_template_kwargs for gpt-oss/Qwen3 templates); the ollama native flavor takes think
  // true/false — ollama levels collapse, the UI only offers off/on anyway. Named providers
  // (openai/anthropic) and the built-in backend stay untouched. - PreYem
  const thinkingSource = settings.mode === "api" && settings.provider === "other";
  if (thinkingSource && !stripThinking) {
    const think = THINK_VALUES.includes(settings.think ?? "") ? settings.think ?? "none" : "none";
    if (kind === "ollama") {
      payload.think = think !== "none";
    } else if (think !== "none") {
      payload.reasoning_effort = think;
    } else {
      payload.reasoning_effort = "none";
      payload.chat_template_kwargs = { enable_thinking: false };
    }
  }

  return { url, headers, payload };
}

async function callOnce(settings: LlmSettings, prompt: string, stripThinking: boolean) {
  const request = buildRequest(settings, prompt, stripThinking);
  activeAbort = new AbortController();
  const response = await fetch(request.url, {
    method: "POST",
    signal: activeAbort.signal,
    headers: request.headers,
    body: JSON.stringify(request.payload),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    const server = serverErrorDetail(response.status, detail);
    const error = new RequestError(server.message);
    error.status = response.status;
    error.kind = server.kind;
    throw error;
  }

  const json = await response.json();

  if (kindOf(settings) === "anthropic") {
    return (Array.isArray(json.content) ? json.content : []).map((part: any) => part.text || "").join(" ");
  }
  if (settings.mode === "api" && settings.provider === "other" && settings.flavor === "ollama") {
    return (json.message && json.message.content) || json.response || "";
  }
  const message = json.choices && json.choices[0] ? json.choices[0].message : null;
  // Reasoning fallback for local reasoning models, same idea as the Groq fix - PreYem
  return (message && (message.content || message.reasoning_content || message.reasoning)) || "";
}

// #21 server error bodies are JSON envelopes ({error:{message,type,code}} OpenAI-style or
// a top-level {type,message} Anthropic-style): split into a human message + an error-type
// label so the error modal can show kind, provider, model and message separately - PreYem
function serverErrorDetail(status: number, detail: string) {
  let message = detail;
  let kind = "HTTP " + status;
  try {
    const json = JSON.parse(detail);
    if (json) {
      const inner = typeof json.error === "object" && json.error ? json.error : json;
      if (typeof inner.message === "string") message = inner.message;
      const type =
        typeof inner.type === "string"
          ? inner.type
          : typeof json.type === "string"
            ? json.type
            : typeof inner.code === "string"
              ? inner.code
              : null;
      if (type) kind = "HTTP " + status + " \u00b7 " + type;
    }
  } catch (error) {
    // Not JSON — keep the raw text
  }
  return { message: message.trim() || "no detail", kind };
}

// Mirror of services/groq-ai-prompt.ts: tolerant slice-out + strict 5-key schema - PreYem
function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

function parseSummary(raw: string) {
  const json = extractJson(
    raw
      .replace(/<think>[\s\S]*?<\/think>/g, "")
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim(),
  );
  if (!json) return null;
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const required = ["post", "community", "communityReaction", "communityReactionBreakdown", "subredditDescription"];
  for (const key of required) {
    if (typeof parsed[key] !== "string") return null;
  }
  return parsed;
}

// Origin (scheme://host) of a URL, for host-permission lookups. - PreYem
function originOf(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol + "//" + parsed.hostname;
  } catch {
    return "";
  }
}

// Whether the extension currently holds host access to this URL's origin. Pre-granted origins
// (localhost/127.0.0.1/reddit) return true; LAN/external origins return true only after the
// settings page's runtime permission prompt was accepted. - PreYem
function hasHostAccess(url: string) {
  return new Promise<boolean>((resolve) => {
    const origin = originOf(url);
    if (!origin) {
      resolve(false);
      return;
    }
    try {
      chrome.permissions.contains({ origins: [origin + "/*"] }, (granted) => {
        void chrome.runtime.lastError;
        resolve(!!granted);
      });
    } catch {
      resolve(false);
    }
  });
}

async function runCustomLlm(message: any, sendResponse: (response?: any) => void) {
  // Local models can stall for minutes before the first byte; the ping keeps the MV3
  // service worker from being shut down mid-request - PreYem
  const keepAlive = setInterval(() => chrome.runtime.getPlatformInfo(() => {}), 20_000);
  try {
    const settings = message.settings;
    const RETRY_RULE = "\nRETRY RULE: Return ONLY valid JSON matching the schema. No reasoning, no text outside the JSON braces.";

    // Malformed JSON gets exactly one stricter retry, never a cloud fallback - PreYem
    // Older/stricter servers reject reasoning_effort/think/chat_template_kwargs, so a 400 on
    // a thinking-capable api:other custom-URL request retries once with those fields
    // stripped — strip-once flag keeps it from looping - PreYem
    let stripped = false;
    let raw;
    try {
      raw = await callOnce(settings, message.prompt, stripped);
    } catch (error) {
      // error.status (not a string match) drives the one-thinking-strip retry - PreYem
      // #26: the strip retry covers the api:other custom URL (the former local source was
      // merged into it) — it sends reasoning_effort/chat_template_kwargs, and a strict
      // server 400s on them.
      const thinkingSource = settings.mode === "api" && settings.provider === "other";
      if (!thinkingSource || !(error instanceof RequestError) || error.status !== 400) throw error;
      stripped = true;
      raw = await callOnce(settings, message.prompt, stripped);
    }
    let summary = parseSummary(raw);
    if (!summary) summary = parseSummary(await callOnce(settings, message.prompt + RETRY_RULE, stripped));

    if (!summary) {
      sendResponse({ ok: false, error: "Your model did not return valid summary JSON, try again or use another model.", kind: "Invalid model output" });
      return;
    }

    summary.aiModel = settings.model;
    sendResponse({ ok: true, summary });
  } catch (error) {
    // #21 kind travels with the message so the error modal can label the failure type;
    // fetch/connection failures come as TypeErrors with cryptic messages, so label those - PreYem
    const requestError = error as RequestError;
    // LAN fix: a fetch TypeError against a host the extension lacks access to (a LAN IP or any
    // non-pre-granted origin) is really a missing host permission, not a dead server — report that
    // clearly instead of the misleading "Network / server unreachable". - PreYem
    const cfg = message.settings;
    if (requestError.name === "TypeError" && cfg && cfg.mode !== "cloud") {
      const target = endpointBase(cfg);
      const granted = await hasHostAccess(target);
      if (!granted) {
        sendResponse({
          ok: false,
          kind: "Permission not granted",
          error:
            "Chromium was not granted access to " +
            originOf(target) +
            ". Open Settings, run Test connection and accept the access prompt, then summarize again.",
        });
        return;
      }
    }
    sendResponse({
      ok: false,
      cancelled: requestError.name === "AbortError" || undefined,
      error: requestError.message || String(error),
      kind: requestError.kind || (requestError.name === "AbortError" ? undefined : requestError.name === "TypeError" ? "Network / server unreachable" : "Request failed"),
    });
  } finally {
    clearInterval(keepAlive);
  }
}
