"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminAPI,
  type EnvFallbackInfo,
  type ProviderConnection
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { kindLabel } from "../providerPresets";

export function useProviderList() {
  const [providers, setProviders] = useState<ProviderConnection[]>([]);
  const [envFallback, setEnvFallback] = useState<EnvFallbackInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await adminAPI.listProviders();
      setProviders(r.data.providers || []);
      setEnvFallback(r.data.env_fallback);
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Health probes run in the background worker; poll the list so the health
  // column updates without a manual refresh.
  useEffect(() => {
    const id = setInterval(() => {
      void load();
    }, 8000);
    return () => clearInterval(id);
  }, [load]);

  const envSummary = useMemo(() => {
    if (!envFallback?.configured) return "";
    return `${kindLabel(envFallback.kind)} · ${envFallback.model || "no model"}${
      envFallback.has_api_key ? " · API key from environment" : " · keyless"
    }`;
  }, [envFallback]);

  const probeNow = async (p: ProviderConnection) => {
    setBusy(`${p.id}:probe`);
    setError("");
    setNotice("");
    try {
      const r = await adminAPI.probeProvider(p.id);
      setNotice(
        r.data.deduplicated
          ? `A probe for ${p.name} is already queued.`
          : `Probe queued for ${p.name}. Health updates when the worker finishes.`
      );
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const makeDefault = async (p: ProviderConnection, reload: () => Promise<void>) => {
    setBusy(`${p.id}:default`);
    setError("");
    setNotice("");
    try {
      await adminAPI.updateProvider(p.id, { is_default: true });
      setNotice(`${p.name} is now the default provider connection.`);
      await load();
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const remove = async (p: ProviderConnection, reload: () => Promise<void>) => {
    if (
      !window.confirm(
        `Delete provider connection "${p.name}"? Agents that do not request a specific connection will fall back to the next default or the environment provider.`
      )
    )
      return;
    setBusy(`${p.id}:delete`);
    setError("");
    setNotice("");
    try {
      await adminAPI.deleteProvider(p.id);
      setNotice(`Provider connection ${p.name} deleted.`);
      await load();
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return {
    providers, envFallback, envSummary, loading, error, notice, busy, load,
    clearNotice: () => setNotice(""), probeNow, makeDefault, remove
  };
}
