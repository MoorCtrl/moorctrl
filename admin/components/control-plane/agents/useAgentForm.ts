"use client";

import { useMemo, useState } from "react";
import {
  adminAPI,
  type ControlPlaneAgentInput,
  type ControlPlaneAgentView,
  type ControlPlaneOverview
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import {
  buildSkillGroups,
  DEFAULT_AUTONOMY,
  MODEL_SUGGESTIONS
} from "./agentConfig";

type Args = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function useAgentForm({ overview, reload, notify }: Args) {
  const { catalog, operator } = overview;
  const skillByKey = useMemo(
    () => new Map(overview.skills.map(s => [s.key, s])),
    [overview.skills]
  );
  const stageByKey = useMemo(
    () => new Map(catalog.stages.map(s => [s.key, s])),
    [catalog.stages]
  );
  const permByKey = useMemo(
    () => new Map(catalog.ai_permissions.map(p => [p.key, p])),
    [catalog.ai_permissions]
  );
  const workflows = useMemo(
    () => overview.workflows.filter(w => w.status !== "archived"),
    [overview.workflows]
  );
  const skillGroups = useMemo(
    () => buildSkillGroups(overview.skills, skillByKey),
    [overview.skills, skillByKey]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ControlPlaneAgentView | null>(null);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const [keyValue, setKeyValue] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [model, setModel] = useState("");
  const [autonomy, setAutonomy] = useState(DEFAULT_AUTONOMY);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [requireApproval, setRequireApproval] = useState(true);
  const [channels, setChannels] = useState<string[]>([]);
  const [maxActions, setMaxActions] = useState(10);
  const [addToWorkflow, setAddToWorkflow] = useState(true);
  const [workflowId, setWorkflowId] = useState("");
  const [blockStage, setBlockStage] = useState("");
  const [blockLabel, setBlockLabel] = useState("");
  const resetForm = () => {
    const preferredWorkflow =
      workflows.find(w => w.status === "published") || workflows[0];
    setKeyValue("");
    setName("");
    setRole("");
    setDescription("");
    setInstructions("");
    setModel("");
    setAutonomy(DEFAULT_AUTONOMY);
    setPermissions([]);
    setSkills([]);
    setRequireApproval(true);
    setChannels([]);
    setMaxActions(10);
    setAddToWorkflow(Boolean(preferredWorkflow));
    setWorkflowId(preferredWorkflow?.id || "");
    setBlockStage("");
    setBlockLabel("");
    setFormError("");
  };

  const openCreate = () => {
    setEditing(null);
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (agent: ControlPlaneAgentView) => {
    setEditing(agent);
    setKeyValue(agent.key);
    setName(agent.name);
    setRole(agent.role);
    setDescription(agent.description);
    setInstructions(agent.instructions);
    setModel(agent.model);
    setAutonomy(agent.autonomy);
    setPermissions([...agent.permissions]);
    setSkills([...agent.skills]);
    setRequireApproval(agent.guardrails.require_human_approval);
    setChannels([...agent.guardrails.allowed_channels]);
    setMaxActions(agent.guardrails.max_actions_per_day);
    setAddToWorkflow(false);
    setWorkflowId("");
    setBlockStage("");
    setBlockLabel("");
    setFormError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setFormError("");
  };

  const firstSkillStage = useMemo(() => {
    for (const key of skills) {
      const sk = skillByKey.get(key);
      if (sk) return sk.stage;
    }
    return "";
  }, [skills, skillByKey]);
  const effectiveBlockStage = blockStage || firstSkillStage;

  const togglePermission = (key: string) => {
    setPermissions(cur =>
      cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]
    );
  };
  const toggleChannel = (ch: string) => {
    setChannels(cur =>
      cur.includes(ch) ? cur.filter(c => c !== ch) : [...cur, ch]
    );
  };
  const toggleSkill = (key: string) => {
    setFormError("");
    if (skills.includes(key)) {
      setSkills(cur => cur.filter(k => k !== key));
      return;
    }
    const sk = skillByKey.get(key);
    if (!sk) return;
    const missing = sk.required_permissions.filter(
      p => !permissions.includes(p)
    );
    const ungrantable = missing.filter(
      p => !operator.grantable_ai_permissions.includes(p)
    );
    if (ungrantable.length > 0) {
      setFormError(
        `Skill ${sk.key} requires AI permissions you cannot grant: ${ungrantable.join(", ")}`
      );
      return;
    }
    setSkills(cur => [...cur, sk.key]);
    if (missing.length > 0)
      setPermissions(cur => Array.from(new Set([...cur, ...missing])));
  };
  const toggleWorkflow = () => setAddToWorkflow(v => !v);

  const missingBySkill = useMemo(() => {
    const out: Array<{ key: string; missing: string[] }> = [];
    for (const key of skills) {
      const sk = skillByKey.get(key);
      if (!sk) continue;
      const missing = sk.required_permissions.filter(
        p => !permissions.includes(p)
      );
      if (missing.length > 0) out.push({ key, missing });
    }
    return out;
  }, [skills, skillByKey, permissions]);

  const canWaiveApproval =
    operator.is_super_admin ||
    (editing ? !editing.guardrails.require_human_approval : false);
  const canSelectAuto = operator.is_super_admin || autonomy === "execute_auto";

  const modelOptions = useMemo(() => {
    const values = new Set<string>(MODEL_SUGGESTIONS);
    if (overview.runtime.model) values.add(overview.runtime.model);
    if (model.trim()) values.add(model.trim());
    if (editing?.model) values.add(editing.model);
    return Array.from(values);
  }, [model, editing, overview.runtime.model]);

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      const payload: ControlPlaneAgentInput = {
        name,
        role,
        description,
        instructions,
        model,
        autonomy,
        permissions,
        skills,
        guardrails: {
          require_human_approval: requireApproval,
          allowed_channels: channels,
          max_actions_per_day: Number(maxActions) || 0
        }
      };
      if (editing) {
        await adminAPI.updateControlPlaneAgent(editing.id, payload);
        notify(`Agent ${name} saved.`);
      } else {
        if (keyValue.trim()) payload.key = keyValue.trim();
        if (addToWorkflow) {
          if (!workflowId)
            throw new Error(
              "Choose a workflow or untick 'Create workflow block'."
            );
          if (!effectiveBlockStage)
            throw new Error(
              "Select at least one skill (or choose a block stage) to create the workflow block."
            );
          payload.workflow_id = workflowId;
          payload.add_to_workflow = true;
          payload.block_stage = effectiveBlockStage;
          if (blockLabel.trim()) payload.block_label = blockLabel.trim();
        }
        const r = await adminAPI.createControlPlaneAgent(payload);
        notify(
          r.data.workflow
            ? `Agent ${name} created as draft and added to workflow "${r.data.workflow.name}" as a new block (pending publish).`
            : `Agent ${name} created as draft.`
        );
      }
      await reload();
      closeForm();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return {
    overview, catalog, operator, workflows, skillByKey, stageByKey, permByKey, skillGroups,
    formOpen, editing, busy, formError, keyValue, setKeyValue, name, setName, role, setRole,
    description, setDescription, instructions, setInstructions, model, setModel, autonomy,
    setAutonomy, permissions, skills, requireApproval, setRequireApproval, channels,
    maxActions, setMaxActions, addToWorkflow, toggleWorkflow, workflowId, setWorkflowId,
    blockStage, setBlockStage, blockLabel, setBlockLabel, firstSkillStage, effectiveBlockStage,
    togglePermission, toggleChannel, toggleSkill, missingBySkill, canWaiveApproval,
    canSelectAuto, modelOptions, openCreate, openEdit, closeForm, submit
  };
}

export type AgentFormController = ReturnType<typeof useAgentForm>;
