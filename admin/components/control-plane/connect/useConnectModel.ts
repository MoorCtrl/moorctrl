"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminAPI,
  type LocalProviderCandidate,
  type ProviderConnection,
  type ProviderConnectionInput,
  type ProviderKind
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { MODEL_ID_RE, PRESETS } from "../providerPresets";
import {
  base64Url,
  OLLAMA_COMMAND,
  OLLAMA_FALLBACK,
  OPENROUTER_STATE_KEY,
  OPENROUTER_VERIFIER_KEY,
  uniqueName,
  type ConnectTab
} from "./connectModelUtils";

type Args = {
  open: boolean;
  canMutate: boolean;
  initialProviders: ProviderConnection[];
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  notify: (msg: string) => void;
};

const DEFAULT_PRESET = PRESETS[0];

export function useConnectModel({
  open,
  canMutate,
  initialProviders,
  onClose,
  onChanged,
  notify
}: Args) {
  const [providers, setProviders] = useState<ProviderConnection[]>(initialProviders);
  const [tab, setTab] = useState<ConnectTab>("quick");
  const [rowNotice, setRowNotice] = useState(""); const [rowError, setRowError] = useState("");
  const [localCandidates, setLocalCandidates] = useState<LocalProviderCandidate[]>([]);
  const [scanningLocal, setScanningLocal] = useState(false); const [localBusy, setLocalBusy] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [presetID, setPresetID] = useState(DEFAULT_PRESET.id); const [name, setName] = useState(DEFAULT_PRESET.label);
  const [kind, setKind] = useState<ProviderKind>(DEFAULT_PRESET.kind); const [baseURL, setBaseURL] = useState(DEFAULT_PRESET.base_url);
  const [apiKey, setApiKey] = useState(""); const [models, setModels] = useState<string[]>([]);
  const [defaultModel, setDefaultModel] = useState(""); const [modelInput, setModelInput] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [busy, setBusy] = useState(""); const [formError, setFormError] = useState("");
  const [discoverNote, setDiscoverNote] = useState(""); const [advancedOpen, setAdvancedOpen] = useState(false);

  const scanLocal = useCallback(async () => {
    setScanningLocal(true);
    try {
      const r = await adminAPI.discoverLocalProviders();
      setLocalCandidates(r.data.candidates || []);
    } catch {
      setLocalCandidates([]);
    } finally {
      setScanningLocal(false);
    }
  }, []);

  const resetForm = useCallback(() => {
    setPresetID(DEFAULT_PRESET.id);
    setName(DEFAULT_PRESET.label);
    setKind(DEFAULT_PRESET.kind);
    setBaseURL(DEFAULT_PRESET.base_url);
    setApiKey("");
    setModels([]);
    setDefaultModel("");
    setModelInput("");
    setIsDefault(false);
    setFormError("");
    setDiscoverNote("");
    setAdvancedOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    setProviders(initialProviders);
    setTab("quick");
    setRowNotice("");
    setRowError("");
    setLocalBusy("");
    setLocalCandidates([]);
    setCopiedKey("");
    resetForm();
    if (canMutate) void scanLocal();
    // initialProviders is intentionally read only when the modal opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, resetForm, scanLocal, canMutate]);

  const selectedPreset = PRESETS.find(p => p.id === presetID);

  const applyPreset = (id: string) => {
    const preset = PRESETS.find(p => p.id === id) || DEFAULT_PRESET;
    setPresetID(preset.id);
    setKind(preset.kind);
    setBaseURL(preset.base_url);
    setName(preset.id === "custom" ? "" : preset.label);
    setFormError("");
    setDiscoverNote("");
  };

  const addModel = (raw: string) => {
    const candidates = raw.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
    if (candidates.length === 0) return;
    for (const candidate of candidates) {
      if (!MODEL_ID_RE.test(candidate)) {
        setFormError(
          `"${candidate}" is not a valid model id (letters, digits, dot, dash, colon, slash or underscore; max 120 characters).`
        );
        return;
      }
    }
    setFormError("");
    setModels(cur => {
      const next = [...cur];
      for (const candidate of candidates) if (!next.includes(candidate)) next.push(candidate);
      return next.slice(0, 100);
    });
    setModelInput("");
  };

  const removeModel = (model: string) => {
    setModels(cur => cur.filter(m => m !== model));
    if (defaultModel === model) setDefaultModel("");
  };

  const fetchModels = async () => {
    if (!baseURL.trim()) {
      setFormError("Enter a base URL before fetching models.");
      return;
    }
    setBusy("discover");
    setFormError("");
    setDiscoverNote("");
    try {
      const r = await adminAPI.discoverProviderModels({
        kind,
        base_url: baseURL.trim(),
        api_key: apiKey.trim() ? apiKey.trim() : undefined
      });
      const fetched = (r.data.models || []).slice(0, 100);
      setModels(fetched);
      setDefaultModel(cur => (cur && fetched.includes(cur) ? cur : fetched[0] || ""));
      setDiscoverNote(
        fetched.length > 0
          ? `Fetched ${fetched.length} model${fetched.length === 1 ? "" : "s"} from the provider.`
          : "The provider returned an empty model list. Add model ids manually."
      );
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const afterConnected = async (created: ProviderConnection) => {
    notify(
      `Model connected: ${created.name}${created.default_model ? ` · ${created.default_model}` : ""}${created.is_default ? " (default)" : ""}. The worker is probing health now.`
    );
    await onChanged();
    onClose();
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      if (!name.trim()) throw new Error("Name is required.");
      if (!baseURL.trim()) throw new Error("Base URL is required.");
      const pendingModels = modelInput.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
      for (const m of pendingModels)
        if (!MODEL_ID_RE.test(m)) throw new Error(`"${m}" is not a valid model id.`);
      const finalModels = [...models];
      for (const m of pendingModels) if (!finalModels.includes(m)) finalModels.push(m);
      const payload: ProviderConnectionInput = {
        name: name.trim(),
        kind,
        base_url: baseURL.trim(),
        models: finalModels,
        default_model: defaultModel
      };
      if (apiKey.trim()) payload.api_key = apiKey.trim();
      if (isDefault) payload.is_default = true;
      // When no models were picked or fetched, let the server fetch them so
      // "paste key and connect" works in a single step.
      if (finalModels.length === 0 && !defaultModel) payload.auto_discover = true;
      const r = await adminAPI.createProvider(payload);
      await afterConnected(r.data.provider);
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const connectLocal = async (c: LocalProviderCandidate) => {
    setLocalBusy(c.base_url);
    setRowError("");
    setRowNotice("");
    try {
      const payload: ProviderConnectionInput = {
        name: uniqueName(c.name, providers),
        kind: c.kind as ProviderKind,
        base_url: c.base_url,
        api_key: "",
        models: c.models,
        default_model: c.default_model || c.models[0] || "",
        is_default: providers.length === 0
      };
      const r = await adminAPI.createProvider(payload);
      await afterConnected(r.data.provider);
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setLocalBusy("");
    }
  };

  const prefillLocal = (c: LocalProviderCandidate) => {
    const preset = PRESETS.find(p => p.id === c.preset);
    setPresetID(preset ? preset.id : "custom");
    setKind((c.kind as ProviderKind) || "openai-compatible");
    setBaseURL(c.base_url);
    setName(uniqueName(c.name, providers));
    setModels(c.models);
    setDefaultModel(c.default_model || "");
    setApiKey("");
    setFormError("");
    setDiscoverNote("");
    setRowNotice(`${c.name} prefilled — add a model id once one is available.`);
    setTab("manual");
  };

  const copyCommand = async (command: string, key: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(cur => (cur === key ? "" : cur)), 1600);
    } catch {
      setCopiedKey("");
    }
  };

  const startOpenRouterOAuth = async () => {
    setRowError("");
    try {
      if (!window.crypto?.subtle)
        throw new Error(
          "This browser context cannot generate PKCE challenges (Web Crypto is unavailable). Use the API key form below instead."
        );
      const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const challenge = base64Url(new Uint8Array(digest));
      const state = base64Url(crypto.getRandomValues(new Uint8Array(12)));
      sessionStorage.setItem(OPENROUTER_VERIFIER_KEY, verifier);
      sessionStorage.setItem(OPENROUTER_STATE_KEY, state);
      const url = new URL("https://openrouter.ai/auth");
      url.searchParams.set("callback_url", `${window.location.origin}/oauth/openrouter`);
      url.searchParams.set("code_challenge", challenge);
      url.searchParams.set("code_challenge_method", "S256");
      url.searchParams.set("state", state);
      url.searchParams.set("key_label", "moorCtlr");
      window.location.href = url.toString();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    }
  };

  const modelOptions = useMemo(() => {
    const list = [...models];
    if (defaultModel && !list.includes(defaultModel)) list.push(defaultModel);
    return list;
  }, [models, defaultModel]);

  const localList = useMemo(() => {
    if (scanningLocal && localCandidates.length === 0) return [];
    const hasOllama = localCandidates.some(c => c.preset === "ollama");
    return hasOllama ? localCandidates : [...localCandidates, OLLAMA_FALLBACK];
  }, [localCandidates, scanningLocal]);

  return {
    tab, setTab, rowNotice, rowError, scanningLocal, localBusy, copiedKey, localList,
    presetID, name, setName, kind, setKind, baseURL, setBaseURL, apiKey, setApiKey,
    defaultModel, setDefaultModel, modelInput, setModelInput, isDefault, setIsDefault,
    busy, formError, discoverNote, advancedOpen, setAdvancedOpen, selectedPreset,
    modelOptions, applyPreset, addModel, removeModel, fetchModels, submit, connectLocal,
    prefillLocal, copyCommand, startOpenRouterOAuth, scanLocal
  };
}

export type ConnectModelController = ReturnType<typeof useConnectModel>;
