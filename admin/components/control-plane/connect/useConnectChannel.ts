"use client";

import { useCallback, useEffect, useState } from "react";
import {
  adminAPI,
  type ChannelConnection,
  type ChannelInput
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { capabilityLabel } from "./channelUtils";

type Args = {
  open: boolean;
  canMutate: boolean;
  initialChannels: ChannelConnection[];
  managed?: boolean;
  managedReady?: boolean;
  sharedNumber?: string;
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  notify: (msg: string) => void;
};

export function useConnectChannel({
  open,
  initialChannels,
  managed,
  managedReady,
  onClose,
  onChanged,
  notify
}: Args) {
  const [channels, setChannels] = useState<ChannelConnection[]>(initialChannels);
  const [serverManaged, setServerManaged] = useState(Boolean(managed));
  const [serverManagedReady, setServerManagedReady] = useState(Boolean(managedReady));
  const effectiveManaged = managed ?? serverManaged;
  const effectiveManagedReady = effectiveManaged && (managedReady ?? serverManagedReady);

  const [rowBusy, setRowBusy] = useState("");
  const [rowNotice, setRowNotice] = useState("");
  const [rowError, setRowError] = useState("");
  const [copiedID, setCopiedID] = useState("");

  const [name, setName] = useState("Photon");
  const [projectID, setProjectID] = useState("");
  const [apiKey, setAPIKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [senderID, setSenderID] = useState("");
  const [capabilities, setCapabilities] = useState<string[]>(["imessage", "sms"]);
  const [isDefault, setIsDefault] = useState(false);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const r = await adminAPI.listChannels();
      setChannels(r.data.channels || []);
      if (typeof r.data.managed === "boolean") setServerManaged(r.data.managed);
      if (typeof r.data.managed_ready === "boolean")
        setServerManagedReady(r.data.managed_ready);
    } catch {
      // Keep the last known list.
    }
  }, []);

  const resetForm = useCallback(() => {
    setName(managed ? "moorctrl SMS / iMessage" : "Photon");
    setProjectID("");
    setAPIKey("");
    setWebhookSecret("");
    setSenderID("");
    setCapabilities(["imessage", "sms"]);
    setIsDefault(false);
    setFormError("");
  }, [managed]);

  useEffect(() => {
    if (!open) return;
    setChannels(initialChannels);
    setServerManaged(Boolean(managed));
    setServerManagedReady(Boolean(managedReady));
    setRowNotice("");
    setRowError("");
    setRowBusy("");
    setCopiedID("");
    resetForm();
    void refresh();
    const poll = setInterval(() => void refresh(), 8000);
    return () => clearInterval(poll);
    // initialChannels is intentionally read only when the modal opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, refresh, resetForm]);

  const toggleCapability = (key: string) => {
    setCapabilities(cur =>
      cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]
    );
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      if (effectiveManaged) {
        if (!effectiveManagedReady)
          throw new Error(
            "moorctrl-hosted SMS / iMessage is not configured on this server yet."
          );
        const payload: ChannelInput = {
          provider: "photon",
          name: "moorctrl SMS / iMessage",
          capabilities: ["imessage", "sms"],
          is_default: channels.length === 0
        };
        const r = await adminAPI.createChannel(payload);
        notify(
          `${r.data.channel.name} enabled. Your agents can now send and receive SMS / iMessage.`
        );
        await onChanged();
        onClose();
        return;
      }
      if (!name.trim()) throw new Error("Connection name is required.");
      if (!projectID.trim()) throw new Error("Photon project ID is required.");
      if (!apiKey.trim()) throw new Error("Photon project API key is required.");
      if (capabilities.length === 0)
        throw new Error(
          "Select at least one capability (for example iMessage and SMS)."
        );
      const payload: ChannelInput = {
        provider: "photon",
        name: name.trim(),
        project_id: projectID.trim(),
        api_key: apiKey.trim(),
        capabilities,
        is_default: isDefault
      };
      if (webhookSecret.trim()) payload.webhook_secret = webhookSecret.trim();
      if (senderID.trim()) payload.default_sender_id = senderID.trim();
      const r = await adminAPI.createChannel(payload);
      const created = r.data.channel;
      notify(
        `Channel connected: ${created.name} · Photon (${created.capabilities.map(capabilityLabel).join(", ")}). Copy its webhook URL into Photon to receive messages.`
      );
      await onChanged();
      onClose();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const makeDefault = async (c: ChannelConnection) => {
    setRowBusy(`${c.id}:default`);
    setRowError("");
    setRowNotice("");
    try {
      await adminAPI.updateChannel(c.id, { is_default: true });
      setRowNotice(`${c.name} is now the default channel.`);
      await refresh();
      await onChanged();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const toggleStatus = async (c: ChannelConnection) => {
    setRowBusy(`${c.id}:status`);
    setRowError("");
    setRowNotice("");
    try {
      await adminAPI.updateChannel(c.id, {
        status: c.status === "disabled" ? "configured" : "disabled"
      });
      setRowNotice(
        c.status === "disabled"
          ? `${c.name} is enabled again.`
          : `${c.name} is disabled; inbound webhooks are acknowledged but ignored.`
      );
      await refresh();
      await onChanged();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const remove = async (c: ChannelConnection) => {
    if (
      !window.confirm(
        `Delete channel connection "${c.name}"? Its webhook URL will stop working immediately.`
      )
    )
      return;
    setRowBusy(`${c.id}:delete`);
    setRowError("");
    setRowNotice("");
    try {
      await adminAPI.deleteChannel(c.id);
      setRowNotice(`Channel connection ${c.name} deleted.`);
      await refresh();
      await onChanged();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const copyWebhook = async (c: ChannelConnection) => {
    setRowError("");
    try {
      await navigator.clipboard.writeText(c.webhook_url);
      setCopiedID(c.id);
      setTimeout(() => setCopiedID(prev => (prev === c.id ? "" : prev)), 1800);
    } catch {
      setRowError("Could not copy automatically — select the URL and copy it manually.");
    }
  };

  return {
    channels, effectiveManaged, effectiveManagedReady, rowBusy, rowNotice,
    rowError, setRowError, copiedID, name, setName, projectID, setProjectID,
    apiKey, setAPIKey, webhookSecret, setWebhookSecret, senderID, setSenderID,
    capabilities, toggleCapability, isDefault, setIsDefault, busy, formError,
    submit, makeDefault, toggleStatus, remove, copyWebhook
  };
}

export type ConnectChannelController = ReturnType<typeof useConnectChannel>;
