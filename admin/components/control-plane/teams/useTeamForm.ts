"use client";

import { useMemo, useState } from "react";
import {
  adminAPI,
  type ControlPlaneOverview,
  type ControlPlaneTeamInput,
  type ControlPlaneTeamMemberInput,
  type ControlPlaneTeamView
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { EMPTY_MEMBER, type MemberDraft } from "./teamConfig";

type Args = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function useTeamForm({ overview, reload, notify }: Args) {
  const { catalog, operator } = overview;
  const stageByKey = useMemo(
    () => new Map(catalog.stages.map(s => [s.key, s])),
    [catalog.stages]
  );
  const agentByID = useMemo(
    () => new Map(overview.agents.map(a => [a.id, a])),
    [overview.agents]
  );
  const permByKey = useMemo(
    () => new Map(catalog.ai_permissions.map(p => [p.key, p])),
    [catalog.ai_permissions]
  );
  const workflows = useMemo(
    () => overview.workflows.filter(w => w.status !== "archived"),
    [overview.workflows]
  );
  const activeAgents = useMemo(
    () => overview.agents.filter(a => a.status !== "archived"),
    [overview.agents]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ControlPlaneTeamView | null>(null);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const [keyValue, setKeyValue] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [mode, setMode] = useState("sequential");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [requireApproval, setRequireApproval] = useState(true);
  const [channels, setChannels] = useState<string[]>([]);
  const [maxActions, setMaxActions] = useState(10);
  const [members, setMembers] = useState<MemberDraft[]>([{ ...EMPTY_MEMBER }]);
  const [addToWorkflow, setAddToWorkflow] = useState(true);
  const [workflowId, setWorkflowId] = useState("");
  const [blockStage, setBlockStage] = useState("");
  const [blockLabel, setBlockLabel] = useState("");

  const resetForm = () => {
    const preferredWorkflow =
      workflows.find(w => w.status === "published") || workflows[0];
    setKeyValue("");
    setName("");
    setDescription("");
    setGoal("");
    setMode("sequential");
    setPermissions([]);
    setRequireApproval(true);
    setChannels([]);
    setMaxActions(10);
    setMembers([{ ...EMPTY_MEMBER }]);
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

  const openEdit = (team: ControlPlaneTeamView) => {
    setEditing(team);
    setKeyValue(team.key);
    setName(team.name);
    setDescription(team.description);
    setGoal(team.goal);
    setMode(team.orchestration_mode);
    setPermissions([...team.permissions]);
    setRequireApproval(team.guardrails.require_human_approval);
    setChannels([...team.guardrails.allowed_channels]);
    setMaxActions(team.guardrails.max_actions_per_day);
    setMembers(
      team.members.map(m => ({
        agent_id: m.agent_id,
        role: m.role,
        stage: m.stage,
        handoff_rule: m.handoff_rule
      }))
    );
    if (team.members.length === 0) setMembers([{ ...EMPTY_MEMBER }]);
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

  const updateMember = (index: number, patch: Partial<MemberDraft>) => {
    setMembers(cur =>
      cur.map((m, i) => {
        if (i !== index) return m;
        const next = { ...m, ...patch };
        if (patch.agent_id !== undefined && patch.agent_id) {
          const agent = agentByID.get(patch.agent_id);
          const firstSkill =
            agent?.skill_details.find(sd => sd.satisfied) ||
            agent?.skill_details[0];
          if (firstSkill) next.stage = firstSkill.stage;
          if (agent && !m.handoff_rule) next.role = agent.role || "specialist";
        }
        return next;
      })
    );
  };
  const addMember = () =>
    setMembers(cur => [...cur, { ...EMPTY_MEMBER, role: "specialist" }]);
  const removeMember = (index: number) =>
    setMembers(cur => cur.filter((_, i) => i !== index));

  const firstMemberStage =
    members.find(m => m.agent_id && stageByKey.has(m.stage))?.stage || "";
  const effectiveBlockStage = blockStage || firstMemberStage;
  const canWaiveApproval =
    operator.is_super_admin ||
    (editing ? !editing.guardrails.require_human_approval : false);

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      const memberPayload: ControlPlaneTeamMemberInput[] = members
        .filter(m => m.agent_id.trim() !== "")
        .map(m => ({
          agent_id: m.agent_id,
          role: m.role,
          stage: m.stage,
          handoff_rule: m.handoff_rule
        }));
      const payload: ControlPlaneTeamInput = {
        name,
        description,
        goal,
        orchestration_mode: mode,
        permissions,
        members: memberPayload,
        guardrails: {
          require_human_approval: requireApproval,
          allowed_channels: channels,
          max_actions_per_day: Number(maxActions) || 0
        }
      };
      if (editing) {
        await adminAPI.updateControlPlaneTeam(editing.id, payload);
        notify(`Team ${name} saved.`);
      } else {
        if (keyValue.trim()) payload.key = keyValue.trim();
        if (addToWorkflow) {
          if (!workflowId)
            throw new Error(
              "Choose a workflow or untick 'Create workflow block'."
            );
          if (!effectiveBlockStage)
            throw new Error(
              "Add at least one member with a stage (or choose a block stage) to create the workflow block."
            );
          payload.workflow_id = workflowId;
          payload.add_to_workflow = true;
          payload.block_stage = effectiveBlockStage;
          if (blockLabel.trim()) payload.block_label = blockLabel.trim();
        }
        const r = await adminAPI.createControlPlaneTeam(payload);
        notify(
          r.data.workflow
            ? `Team ${name} created as draft and added to workflow "${r.data.workflow.name}" as a new block (pending publish).`
            : `Team ${name} created as draft.`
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
    overview, catalog, operator, workflows, activeAgents, stageByKey, agentByID, permByKey,
    formOpen, editing, busy, formError, keyValue, setKeyValue, name, setName, description,
    setDescription, goal, setGoal, mode, setMode, permissions, requireApproval,
    setRequireApproval, channels, maxActions, setMaxActions, members, addToWorkflow,
    setAddToWorkflow, workflowId, setWorkflowId, blockStage, setBlockStage, blockLabel,
    setBlockLabel, togglePermission, toggleChannel, updateMember, addMember, removeMember,
    firstMemberStage, effectiveBlockStage, canWaiveApproval, openCreate, openEdit, closeForm,
    submit
  };
}

export type TeamFormController = ReturnType<typeof useTeamForm>;
