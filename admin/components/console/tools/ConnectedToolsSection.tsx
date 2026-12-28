"use client";

import { Plus } from "lucide-react";
import type { CustomTool, MCPServer } from "@/lib/api";
import { CustomToolCard } from "./CustomToolCard";
import { McpServerCard } from "./McpServerCard";
import type { ToolHandlers } from "./tool-utils";

const GROUP_LABEL_CLS =
  "mb-1 font-mono text-[10px] font-medium uppercase leading-normal tracking-wider text-text-muted sm:mb-1.5 sm:text-base";

const ADD_BTN_CLS =
  "inline-flex cursor-pointer items-center gap-1 bg-[var(--tint-neutral-strong)] px-2 py-1 text-[11px] font-semibold leading-normal text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-base";

export function ConnectedToolsSection({
  customTools,
  mcpServers,
  rowError,
  handlers,
  onAddCustom,
  onAddMcp,
}: {
  customTools: CustomTool[];
  mcpServers: MCPServer[];
  rowError: string;
  handlers: ToolHandlers;
  onAddCustom: () => void;
  onAddMcp: () => void;
}) {
  const { canMutate } = handlers;
  return (
    <section className="mt-3 sm:mt-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        <h2 className="m-0 font-mono text-sm font-semibold uppercase leading-tight tracking-wider text-[var(--tone-orange)] sm:text-base sm:leading-normal">
          Connected Tools
        </h2>
        {canMutate && (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onAddCustom}
              className={`${ADD_BTN_CLS} bg-[var(--btn-primary-bg)] text-white hover:bg-[var(--btn-primary-hover)]`}
            >
              <Plus size={12} aria-hidden="true" className="sm:h-[13px] sm:w-[13px]" /> Add custom tool
            </button>
            <button type="button" onClick={onAddMcp} className={ADD_BTN_CLS}>
              <Plus size={12} aria-hidden="true" className="sm:h-[13px] sm:w-[13px]" /> MCP
            </button>
          </div>
        )}
      </div>

      {!canMutate && (
        <div className="mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2 sm:text-base sm:leading-normal">
          Read-only: adding, testing, changing or removing connected tools requires the
          Agent Operations console permission.
        </div>
      )}
      {rowError && (
        <div className="mt-2 whitespace-pre-wrap bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-[var(--tone-error)] sm:mt-2.5 sm:px-3 sm:py-2 sm:text-base sm:leading-normal">
          {rowError}
        </div>
      )}

      {customTools.length === 0 && mcpServers.length === 0 ? (
        <div className="mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2.5 sm:text-base">
          No connected HTTP or MCP tools yet. Connected tools appear here and in grants.
        </div>
      ) : (
        <div className="mt-2 grid gap-2 sm:mt-2.5 sm:gap-3">
          {customTools.length > 0 && (
            <div>
              <div className={GROUP_LABEL_CLS}>Custom HTTP tools · {customTools.length}</div>
              <div className="grid gap-1.5 sm:gap-2.5">
                {customTools.map(tool => (
                  <CustomToolCard key={tool.id} tool={tool} handlers={handlers} />
                ))}
              </div>
            </div>
          )}
          {mcpServers.length > 0 && (
            <div>
              <div className={GROUP_LABEL_CLS}>MCP servers · {mcpServers.length}</div>
              <div className="grid gap-1.5 sm:gap-2.5">
                {mcpServers.map(server => (
                  <McpServerCard key={server.id} server={server} handlers={handlers} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
