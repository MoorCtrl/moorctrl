"use client";

import { useCallback, useEffect, useState } from "react";
import { adminAPI, MemoryFact, OperationsTurn } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, Panel, extractErr, fmtDate } from "@/components/ui";
import { Badge, Btn, Select, TextInput } from "@/components/control-plane/shared";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";
import { Brain, RefreshCw, Search } from "lucide-react";

export function MemoryPage() {
  const { overview } = useConsole();
  const activeAgents = overview.agents.filter(a => a.status === "active");
  const defaultAgent = (activeAgents[0] || overview.agents[0])?.id || "";

  const [factAgentID, setFactAgentID] = useState(defaultAgent);
  const [factQuery, setFactQuery] = useState("");
  const [facts, setFacts] = useState<MemoryFact[]>([]);
  const [factsLoading, setFactsLoading] = useState(false);
  const [factsError, setFactsError] = useState("");

  const [turnAgentID, setTurnAgentID] = useState("");
  const [turns, setTurns] = useState<OperationsTurn[]>([]);
  const [turnsLoading, setTurnsLoading] = useState(false);
  const [turnsError, setTurnsError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadFacts = useCallback(async () => {
    if (!factAgentID) {
      setFacts([]);
      return;
    }
    setFactsLoading(true);
    setFactsError("");
    try {
      const r = await adminAPI.listMemories(factAgentID, factQuery.trim(), 50);
      setFacts(r.data.facts || []);
    } catch (e: unknown) {
      setFactsError(extractErr(e));
    } finally {
      setFactsLoading(false);
    }
  }, [factAgentID, factQuery]);

  const loadTurns = useCallback(async () => {
    setTurnsLoading(true);
    setTurnsError("");
    try {
      const r = await adminAPI.listTurns({ agent_id: turnAgentID || undefined, limit: 50 });
      setTurns(r.data.turns || []);
    } catch (e: unknown) {
      setTurnsError(extractErr(e));
    } finally {
      setTurnsLoading(false);
    }
  }, [turnAgentID]);

  useEffect(() => {
    void loadFacts();
  }, [loadFacts]);
  useEffect(() => {
    void loadTurns();
  }, [loadTurns]);

  const refreshAll = async () => {
    setRefreshing(true);
    await Promise.all([loadFacts(), loadTurns()]);
    setRefreshing(false);
  };

  return (
    <div>
      <PageHeader
        icon={<Brain size={19} />}
        title="Memory Explorer"
        subtitle="Durable facts stored through store_memory and conversation turns recorded per agent + session. Facts and session history are injected into the prompt when relevant and can be recalled or searched during a run."
        badge={
          <Badge tone="var(--tone-blue-bright)">
            {facts.length} facts · {turns.length} turns shown
          </Badge>
        }
        onRefresh={refreshAll}
        refreshing={refreshing}
      />

      <Panel
        title="Durable facts"
        subtitle="Stored per agent; upserted by normalized key. Only agents with ai:memory.write (for example the Memory capture skill) can write facts."
        right={
          <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
            <Select
              value={factAgentID}
              onChange={e => setFactAgentID(e.target.value)}
              className="w-full min-w-0 max-sm:py-1 max-sm:text-xs sm:w-[180px]"
              aria-label="Facts agent"
            >
              {overview.agents.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
            <div className="relative min-w-0 flex-1 sm:w-[200px] sm:flex-none">
              <Search
                size={12}
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-text-muted sm:left-2 sm:top-[9px] sm:h-3 sm:w-3 sm:translate-y-0"
              />
              <TextInput
                value={factQuery}
                onChange={e => setFactQuery(e.target.value)}
                placeholder="Search facts…"
                className="pl-4 max-sm:py-1 max-sm:text-xs"
              />
            </div>
            <Btn onClick={() => void loadFacts()} disabled={factsLoading} className="shrink-0">
              <RefreshCw size={12} /> {factsLoading ? "Loading…" : "Refresh"}
            </Btn>
          </div>
        }
      >
        {factsError && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base">{factsError}</div>}
        {overview.agents.length === 0 ? (
          <Empty>No agents exist yet.</Empty>
        ) : facts.length === 0 ? (
          <Empty>
            {factsLoading
              ? "Loading facts…"
              : factQuery.trim()
                ? "No stored facts match this search."
                : "No durable facts stored yet for this agent. Ask an agent with Memory capture (ai:memory.write) to remember something — for example: “Remember that my preferred currency is EUR.”"}
          </Empty>
        ) : (
          <>
            <div className="grid gap-1.5 md:hidden">
              {facts.map(fact => (
                <div key={fact.id} className="border border-border bg-[var(--tint-neutral)] px-2 py-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-all font-mono text-[10px] font-semibold leading-snug text-accent">
                      {fact.key}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-[9px] leading-snug text-text-muted">
                      {fmtDate(fact.updated_at)}
                    </span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap break-words text-xs leading-snug text-text-primary">
                    {fact.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable
                head={
                  <>
                    <Th>Fact key</Th>
                    <Th>Content</Th>
                    <Th>Updated</Th>
                  </>
                }
              >
                {facts.map(fact => (
                  <TableRow key={fact.id}>
                    <Td className="whitespace-nowrap font-mono text-sm sm:text-base">{fact.key}</Td>
                    <Td className="max-w-[700px] whitespace-pre-wrap break-words">{fact.content}</Td>
                    <Td className="whitespace-nowrap text-text-muted">{fmtDate(fact.updated_at)}</Td>
                  </TableRow>
                ))}
              </DataTable>
            </div>
          </>
        )}
      </Panel>

      <Panel
        title="Conversation turns"
        subtitle="Newest recorded turns across sessions. The runtime replays the last 12 turns for the same agent + session as chat history."
        right={
          <div className="flex w-full items-center gap-1.5 sm:w-auto sm:flex-wrap">
            <Select
              value={turnAgentID}
              onChange={e => setTurnAgentID(e.target.value)}
              className="min-w-0 flex-1 max-sm:py-1 max-sm:text-xs sm:w-[180px] sm:flex-none"
              aria-label="Turns agent"
            >
              <option value="">All agents</option>
              {overview.agents.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
            <Btn onClick={() => void loadTurns()} disabled={turnsLoading} className="shrink-0">
              <RefreshCw size={12} /> {turnsLoading ? "Loading…" : "Refresh"}
            </Btn>
          </div>
        }
      >
        {turnsError && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base">{turnsError}</div>}
        {turns.length === 0 ? (
          <Empty>
            {turnsLoading
              ? "Loading turns…"
              : "No conversation turns recorded yet. Run an agent from the Run Console to start a session."}
          </Empty>
        ) : (
          <>
            <div className="grid gap-1.5 md:hidden">
              {turns.map(t => (
                <div key={t.id} className="border border-border bg-[var(--tint-neutral)] px-2 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Badge tone={t.role === "assistant" ? "var(--tone-blue-bright)" : "var(--tone-slate)"}>
                      {t.role}
                    </Badge>
                    <span className="min-w-0 truncate text-[11px] font-medium leading-snug text-text-primary">
                      {t.agent_name || "—"}
                    </span>
                    <span className="ml-auto shrink-0 font-mono text-[9px] leading-snug text-text-muted">
                      {t.token_count} tok
                    </span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap break-words text-xs leading-snug text-text-secondary">
                    {t.content_preview || "—"}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[9px] leading-snug text-text-muted">
                    <span className="min-w-0 truncate">session {t.session_id}</span>
                    <span className="ml-auto shrink-0 whitespace-nowrap">{fmtDate(t.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable
                head={
                  <>
                    <Th>When</Th>
                    <Th>Agent</Th>
                    <Th>Role</Th>
                    <Th>Session</Th>
                    <Th>Content</Th>
                    <Th>Tokens</Th>
                  </>
                }
              >
                {turns.map(t => (
                  <TableRow key={t.id}>
                    <Td className="whitespace-nowrap text-text-muted">{fmtDate(t.created_at)}</Td>
                    <Td className="whitespace-nowrap">{t.agent_name || "—"}</Td>
                    <Td>
                      <Badge tone={t.role === "assistant" ? "var(--tone-blue-bright)" : "var(--tone-slate)"}>
                        {t.role}
                      </Badge>
                    </Td>
                    <Td className="whitespace-nowrap font-mono text-sm sm:text-base">{t.session_id}</Td>
                    <Td className="max-w-[640px] whitespace-pre-wrap break-words">
                      {t.content_preview || "—"}
                    </Td>
                    <Td>{t.token_count}</Td>
                  </TableRow>
                ))}
              </DataTable>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
