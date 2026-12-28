"use client";

import type { ControlPlaneAIPermission, ControlPlaneAgentView, RuntimeToolSummary } from "@/lib/api";
import { Select, TextInput } from "@/components/control-plane/shared";
import { AgentOffer } from "./AgentOffer";

const EMPTY_CLS =
  "mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-xs font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2.5 sm:text-base";

const PERM_CHIP_CLS =
  "inline-flex items-center px-1 py-0.5 font-mono text-[9px] font-semibold leading-none sm:px-2 sm:text-base sm:leading-normal";

export function BuiltinToolsSection({
  builtinTools,
  filteredBuiltin,
  toolPermissionKeys,
  maxAgents,
  permByKey,
  agentsFor,
  search,
  onSearch,
  permFilter,
  onPermFilter,
  minAgents,
  onMinAgents,
}: {
  builtinTools: RuntimeToolSummary[];
  filteredBuiltin: RuntimeToolSummary[];
  toolPermissionKeys: string[];
  maxAgents: number;
  permByKey: Map<string, ControlPlaneAIPermission>;
  agentsFor: (perms: string[]) => ControlPlaneAgentView[];
  search: string;
  onSearch: (value: string) => void;
  permFilter: string;
  onPermFilter: (value: string) => void;
  minAgents: number;
  onMinAgents: (value: number) => void;
}) {
  return (
    <section className="mt-3 sm:mt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 sm:gap-y-2">
        <h2 className="m-0 font-mono text-sm font-semibold uppercase leading-tight tracking-wider text-[var(--tone-blue-bright)] sm:text-base sm:leading-normal">
          Built-in Runtime Tools <span className="text-text-muted">({builtinTools.length})</span>
        </h2>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
          <div className="w-full sm:w-[220px]">
            <TextInput
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="Search tools..."
              aria-label="Search built-in runtime tools"
            />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-1.5 sm:flex sm:items-center sm:gap-2">
            <div className="min-w-0">
              <Select
                value={permFilter}
                onChange={e => onPermFilter(e.target.value)}
                aria-label="Filter by required permission"
              >
                <option value="all">All</option>
                <option value="none">No permission needed</option>
                {toolPermissionKeys.map(key => (
                  <option key={key} value={key}>{key}</option>
                ))}
              </Select>
            </div>
            <div className="min-w-0">
              <Select
                value={String(minAgents)}
                onChange={e => onMinAgents(Number(e.target.value))}
                aria-label="Minimum agents offered"
              >
                {Array.from({ length: Math.max(0, maxAgents) + 1 }, (_, n) => n).map(n => (
                  <option key={n} value={n}>{n}+</option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </div>

      {builtinTools.length === 0 ? (
        <div className={EMPTY_CLS}>No built-in runtime tools are registered.</div>
      ) : filteredBuiltin.length === 0 ? (
        <div className={EMPTY_CLS}>No built-in tools match these filters.</div>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-3 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-3">
          {filteredBuiltin.map(tool => {
            const agents = agentsFor(tool.required_permissions);
            return (
              <article key={tool.name} className="flex min-w-0 flex-col bg-[var(--tint-neutral)] p-1.5 sm:p-3">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:block">
                  <h3 className="m-0 min-w-0 wrap-anywhere font-mono text-[13px] font-semibold leading-tight text-[var(--tone-orange)] sm:text-base sm:leading-snug">
                    {tool.name}
                  </h3>
                  <div className="flex flex-wrap gap-1 sm:mt-2 sm:gap-1.5">
                    {tool.required_permissions.length === 0 ? (
                      <span className={`${PERM_CHIP_CLS} bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)]`}>
                        No permission needed
                      </span>
                    ) : (
                      tool.required_permissions.map(p => {
                        const perm = permByKey.get(p);
                        return (
                          <span
                            key={p}
                            title={perm ? `${perm.label} · ${perm.description}` : p}
                            className={`${PERM_CHIP_CLS} bg-[color-mix(in_srgb,var(--tone-teal)_14%,transparent)] text-[var(--tone-teal)]`}
                          >
                            {p}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
                <p className="mb-0 mt-1 line-clamp-2 flex-1 text-xs font-medium leading-snug text-text-secondary sm:mt-2.5 sm:line-clamp-none sm:text-base">
                  {tool.description}
                </p>
                <div className="mt-1 sm:mt-3">
                  <AgentOffer agents={agents} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
