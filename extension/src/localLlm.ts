import { buildPrompt } from "../../shared/buildPrompt";
import { matchLang, sanitizeLang } from "../../shared/languages";
import type { SummarizeRequest, SummarizeResponse } from "../../shared/types";

// #18 (rework): own-API/local modes hand the prompt to the extension's background page,
// which talks straight to the user's provider — Reddit's page CORS can't break their
// endpoint, and request building/parsing/retry live there (shared buildPrompt keeps
// the prompt byte-identical to the cloud path) - PreYem
// NOTE: chrome.storage keys cannot contain dots, so plan #18's `rs.settings` is stored as `rs_settings`.
export const SETTINGS_KEY = "rs_settings";
// #21 v3: { v, activeKey, slots } — each source ("api:openai", "api:other", ...) keeps
// its own endpoint/key/model/think so switching sources never clobbers another's fields - PreYem
export const SETTINGS_VERSION = 3;

// #25: add-on language state is a separate key so changing a language never invalidates
// saved settings under rs_settings. First load persists browser-default languages.
// #26: v2 collapses the two languages into ONE preferred language that drives both the
// add-on UI and the summary output; the settings page itself stays frozen English.
export const UI_STORAGE_KEY = "rs_ui";
export const UI_VERSION = 2;

export interface LocalSettings {
  v: number;
  // #26 Phase 2: the separate "local" source was retired — its saved slots migrate into api:other
  mode: "cloud" | "api";
  provider?: "openai" | "anthropic" | "other";
  flavor?: "openai" | "ollama";
  endpoint?: string;
  apiKey?: string;
  model?: string;
  // #19 thinking level for custom-URL (api:other) requests; missing/invalid means "none" —
  // background owns the per-flavor mapping, and invalid values never invalidate settings - PreYem
  think?: "none" | "low" | "medium" | "high";
}

const THINK_VALUES = ["none", "low", "medium", "high"];

// Dedicated error type so content.ts can tell local/API failures (user-facing message)
// apart from cloud backend failures (generic message). #21: carries provider/model/kind so
// the error modal can attribute the failure to the exact source it came from - PreYem
export class LocalSummarizeError extends Error {
  provider: string;
  model: string;
  kind: string;
  constructor(message: string, provider: string, model: string, kind: string) {
    super(message);
    this.provider = provider;
    this.model = model;
    this.kind = kind;
  }
}

// #20 cancellation: the background aborted this round-trip because the user navigated
// away/closed the tab — content.ts stays silent instead of flashing an error - PreYem
export class CancelledError extends Error {
  constructor(message?: string) {
    super(message || "Request cancelled");
  }
}

// LAN fix: an endpoint without a scheme ("localhost:8080/v1") is not a valid URL; prepend
// http:// so legacy/scheme-less saved settings still validate. The background normalizes the
// URL again when it builds the request, so this only gates validation here. - PreYem
function normalizeEndpoint(value: string | undefined): string {
  const trimmed = (value || "").trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) return trimmed;
  return "http://" + trimmed;
}

function isValidEndpoint(value: string | undefined): boolean {
  const normalized = normalizeEndpoint(value);
  if (!normalized) return false;
  try {
    const url = new URL(normalized);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// Returns the saved settings when they match the current schema version, else null → cloud default.
// #21 v3: the active slot is expanded back into the flat LocalSettings the background expects - PreYem
export function readSettings(): Promise<LocalSettings | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(SETTINGS_KEY, (data: any) => {
      if (chrome.runtime.lastError) {
        resolve(null);
        return;
      }
      const saved = data[SETTINGS_KEY];
      if (!saved || saved.v !== SETTINGS_VERSION) {
        resolve(null);
        return;
      }
      const activeKey = typeof saved.activeKey === "string" ? saved.activeKey : "";
      const rawSlot = saved.slots && typeof saved.slots === "object" ? saved.slots[activeKey] : null;
      if (!rawSlot) {
        resolve(null);
        return;
      }
      // #26 Phase 2: a saved local:* slot is migrated into the api:other custom-URL shape so
      // existing users keep their endpoint/key/model/think config (the flavor carries over —
      // ollama native vs OpenAI-compat). Read-time migration; storage keeps the old slot
      // until the user re-saves from the settings page.
      const slot = rawSlot.mode === "local" ? { ...rawSlot, mode: "api", provider: "other" } : rawSlot;
      const settings: LocalSettings = {
        v: SETTINGS_VERSION,
        mode: slot.mode,
        provider: slot.provider,
        flavor: slot.flavor,
        endpoint: slot.endpoint,
        apiKey: slot.apiKey,
        model: slot.model,
        think: slot.think,
      };
      const modeOk = settings.mode === "cloud" || settings.mode === "api";
      if (!modeOk) {
        resolve(null);
        return;
      }
      if (settings.think !== undefined && THINK_VALUES.indexOf(settings.think) < 0) {
        delete settings.think;
      }
      if (settings.mode === "api") {
        const providerOk = settings.provider === "openai" || settings.provider === "anthropic" || settings.provider === "other";
        const endpointOk = settings.provider !== "other" || isValidEndpoint(settings.endpoint);
        // #26 Phase 2: the API key is required for the named providers but OPTIONAL for the
        // custom URL (keyless local servers like LM Studio/ollama)
        const keyOk = settings.provider === "other" || !!settings.apiKey;
        if (!providerOk || !settings.model || !endpointOk || !keyOk) {
          resolve(null);
          return;
        }
      }
      resolve(settings);
    });
  });
}

// #26: single preferred language (drives add-on UI + summary output). Missing/invalid
// values are repaired and persisted so the first install defaults to the browser language
// once; afterwards only Save-gated settings edits change it - PreYem
function defaultPreferredLanguage(): string {
  return matchLang(navigator?.language || "") || "en";
}

function persistedPreferredLanguage(saved: any): string | null {
  if (!saved || saved.v !== UI_VERSION) return null;
  const language = typeof saved.preferredLanguage === "string" ? sanitizeLang(saved.preferredLanguage) : null;
  return language || null;
}

function persistPreferredLanguage(language: string): void {
  try {
    chrome.storage.local.set({ [UI_STORAGE_KEY]: { v: UI_VERSION, preferredLanguage: language } }, () => {
      void chrome.runtime.lastError;
    });
  } catch {
    // Ignore language persistence failures; the caller can still use the returned defaults. - PreYem
  }
}

export function readPreferredLanguage(): Promise<string> {
  return new Promise((resolve) => {
    chrome.storage.local.get(UI_STORAGE_KEY, (data: any) => {
      const saved = chrome.runtime.lastError ? null : data[UI_STORAGE_KEY];
      const language = persistedPreferredLanguage(saved) ?? defaultPreferredLanguage();
      if (chrome.runtime.lastError || !persistedPreferredLanguage(saved)) persistPreferredLanguage(language);
      resolve(language);
    });
  });
}

// Human label of the source a request went to, shown in the error modal - PreYem
function providerLabel(settings: LocalSettings): string {
  // #26 Phase 2: the former local source merged into api:other; label custom URLs distinctly
  if (settings.mode === "api" && settings.provider === "other") {
    return "Custom endpoint - " + (settings.endpoint || "");
  }
  return "AI Provider - " + (settings.provider || "openai");
}

// One round-trip to the background page (LOCAL_LLM). The prompt is built content-side
// with the shared buildPrompt so cloud and local stay byte-identical - PreYem
export async function summarizeLocally(settings: LocalSettings, data: SummarizeRequest): Promise<SummarizeResponse> {
  const prompt = buildPrompt(data);

  const response = await new Promise<any>((deliver) => {
    chrome.runtime.sendMessage({ type: "LOCAL_LLM", settings, prompt }, (res: any) => {
      if (chrome.runtime.lastError) {
        deliver({ ok: false, error: chrome.runtime.lastError.message || "No response from the extension's background page" });
      } else if (!res) {
        deliver({ ok: false, error: "The extension's background page did not answer" });
      } else {
        deliver(res);
      }
    });
  });

  if (response.cancelled) {
    throw new CancelledError(response.error);
  }
  if (!response.ok || !response.summary) {
    throw new LocalSummarizeError(
      response.error || "Local request failed without a message from the server",
      providerLabel(settings),
      settings.model || "no model",
      response.kind || "Request failed",
    );
  }
  return response.summary as SummarizeResponse;
}
