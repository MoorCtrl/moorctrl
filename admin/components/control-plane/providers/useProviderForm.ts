"use client";

import { useMemo, useState } from "react";
import {
  adminAPI,
  type ProviderConnection,
  type ProviderConnectionInput,
  type ProviderKind
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { MODEL_ID_RE, PRESETS } from "../providerPresets";

type Args = {
  load: () => Promise<void>;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
  clearNotice: () => void;
};

export function useProviderForm({ load, reload, notify, clearNotice }: Args) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProviderConnection | null>(null);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const [discoverNote, setDiscoverNote] = useState("");
  const [presetID, setPresetID] = useState("openai");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<ProviderKind>("openai-compatible");
  const [baseURL, setBaseURL] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [clearKey, setClearKey] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [defaultModel, setDefaultModel] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const resetForm = (presetId = "openai") => {
    const preset = PRESETS.find(p => p.id === presetId) || PRESETS[0];
    setPresetID(preset.id);
    setName(preset.id === "custom" ? "" : preset.label);
    setKind(preset.kind);
    setBaseURL(preset.base_url);
    setApiKey("");
    setClearKey(false);
    setModels([]);
    setDefaultModel("");
    setModelInput("");
    setIsDefault(false);
    setFormError("");
    setDiscoverNote("");
  };

  const openCreate = () => {
    setEditing(null);
    resetForm("openai");
    setFormOpen(true);
    clearNotice();
  };

  const openEdit = (p: ProviderConnection) => {
    setEditing(p);
    setPresetID("custom");
    setName(p.name);
    setKind(p.kind);
    setBaseURL(p.base_url);
    setApiKey("");
    setClearKey(false);
    setModels([...p.models]);
    setDefaultModel(p.default_model);
    setModelInput("");
    setIsDefault(p.is_default);
    setFormError("");
    setDiscoverNote("");
    clearNotice();
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setFormError("");
    setDiscoverNote("");
  };

  const applyPreset = (id: string) => {
    const preset = PRESETS.find(p => p.id === id) || PRESETS[0];
    setPresetID(preset.id);
    setKind(preset.kind);
    setBaseURL(preset.base_url);
    if (!editing) setName(preset.id === "custom" ? "" : preset.label);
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
        provider_id: editing?.id,
        kind,
        base_url: baseURL.trim(),
        api_key: apiKey.trim() ? apiKey.trim() : undefined
      });
      const fetched = (r.data.models || []).slice(0, 100);
      setModels(fetched);
      setDefaultModel(cur => (cur && fetched.includes(cur) ? cur : fetched[0] || ""));
      setDiscoverNote(
        fetched.length > 0
          ? `Fetched ${fetched.length} model${fetched.length === 1 ? "" : "s"} from the provider. Pick a default model below.`
          : "The provider returned an empty model list. Add model ids manually."
      );
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      if (!name.trim()) throw new Error("Name is required.");
      if (!baseURL.trim()) throw new Error("Base URL is required.");
      if (clearKey && apiKey.trim())
        throw new Error("Enter a new API key or tick 'Remove saved API key', not both.");
      if (modelInput.trim()) {
        const pending = modelInput.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
        for (const m of pending)
          if (!MODEL_ID_RE.test(m)) throw new Error(`"${m}" is not a valid model id.`);
      }
      const pendingModels = modelInput.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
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
      if (editing) {
        if (isDefault && !editing.is_default) payload.is_default = true;
        if (clearKey) payload.clear_api_key = true;
        await adminAPI.updateProvider(editing.id, payload);
        notify(`Provider connection ${name.trim()} saved.`);
      } else {
        if (isDefault) payload.is_default = true;
        await adminAPI.createProvider(payload);
        notify(`Provider connection ${name.trim()} created.`);
      }
      await load();
      await reload();
      closeForm();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const selectedPreset = PRESETS.find(p => p.id === presetID);
  const modelOptions = useMemo(() => {
    const list = [...models];
    if (defaultModel && !list.includes(defaultModel)) list.push(defaultModel);
    return list;
  }, [models, defaultModel]);

  return {
    formOpen, editing, busy, formError, discoverNote, presetID, name, setName, kind,
    setKind, baseURL, setBaseURL, apiKey, setApiKey, clearKey, setClearKey, models,
    defaultModel, setDefaultModel, modelInput, setModelInput, isDefault, setIsDefault,
    selectedPreset, modelOptions, openCreate, openEdit, closeForm, applyPreset, addModel,
    removeModel, fetchModels, submit
  };
}

export type ProviderFormController = ReturnType<typeof useProviderForm>;
