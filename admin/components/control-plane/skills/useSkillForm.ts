"use client";

import { useMemo, useState } from "react";
import {
  adminAPI,
  type ControlPlaneOverview,
  type ControlPlaneSkillInput,
  type ControlPlaneSkillView
} from "@/lib/api";
import { extractErr } from "@/components/ui";

type Args = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function useSkillForm({ overview, reload, notify }: Args) {
  const { catalog, operator } = overview;
  const stageByKey = useMemo(
    () => new Map(catalog.stages.map(s => [s.key, s])),
    [catalog.stages]
  );
  const permByKey = useMemo(
    () => new Map(catalog.ai_permissions.map(p => [p.key, p])),
    [catalog.ai_permissions]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ControlPlaneSkillView | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [keyValue, setKeyValue] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [stage, setStage] = useState("research");
  const [risk, setRisk] = useState("low");
  const [requiredPermissions, setRequiredPermissions] = useState<string[]>([]);
  const [toolNames, setToolNames] = useState<string[]>([]);
  const [external, setExternal] = useState(false);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [status, setStatus] = useState("active");

  const openCreate = () => {
    setEditing(null);
    setKeyValue("");
    setName("");
    setDescription("");
    setCategory("General");
    setStage("research");
    setRisk("low");
    setRequiredPermissions([]);
    setToolNames([]);
    setExternal(false);
    setRequiresApproval(false);
    setStatus("active");
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (skill: ControlPlaneSkillView) => {
    setEditing(skill);
    setKeyValue(skill.key);
    setName(skill.name);
    setDescription(skill.description);
    setCategory(skill.category);
    setStage(skill.stage);
    setRisk(skill.risk_level);
    setRequiredPermissions([...skill.required_permissions]);
    setToolNames([...skill.tool_names]);
    setExternal(skill.external_side_effect);
    setRequiresApproval(skill.requires_approval);
    setStatus(skill.status);
    setFormError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setFormError("");
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      const payload: ControlPlaneSkillInput = {
        name,
        description,
        category,
        stage,
        risk_level: risk,
        required_permissions: requiredPermissions,
        tool_names: toolNames,
        requires_approval: requiresApproval
      };
      if (editing) {
        payload.status = status;
        await adminAPI.updateControlPlaneSkill(editing.id, payload);
        notify(`Skill ${name} saved.`);
      } else {
        if (keyValue.trim()) payload.key = keyValue.trim();
        payload.external_side_effect = external;
        payload.status = "active";
        await adminAPI.createControlPlaneSkill(payload);
        notify(`Custom skill ${name} created.`);
      }
      await reload();
      closeForm();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const toggleStatus = async (skill: ControlPlaneSkillView) => {
    const next = skill.status === "active" ? "disabled" : "active";
    setBusy(`${skill.id}:status`);
    setError("");
    try {
      await adminAPI.updateControlPlaneSkill(skill.id, { status: next });
      notify(`Skill ${skill.name} is now ${next}.`);
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return {
    overview, catalog, operator, stageByKey, permByKey,
    formOpen, editing, busy, error, formError, keyValue, setKeyValue, name, setName,
    description, setDescription, category, setCategory, stage, setStage, risk, setRisk,
    requiredPermissions, setRequiredPermissions, toolNames, setToolNames, external,
    setExternal, requiresApproval, setRequiresApproval, status, setStatus,
    openCreate, openEdit, closeForm, submit, toggleStatus
  };
}

export type SkillFormController = ReturnType<typeof useSkillForm>;
