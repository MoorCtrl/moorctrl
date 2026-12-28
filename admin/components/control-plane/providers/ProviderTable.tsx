"use client";

import type { ProviderConnection } from "@/lib/api";
import { Empty, Panel, fmtDate } from "@/components/ui";
import { Badge, Btn } from "../shared";
import { healthTone, kindLabel } from "../providerPresets";
import { KeyRound, Pencil, RefreshCw, Star, Trash2 } from "lucide-react";

const TH = "whitespace-nowrap border-b border-border px-1.5 py-1 font-semibold";
const TD = "px-1.5 py-1 align-top";

export function ProviderTable({
  providers,
  loading,
  canMutate,
  busy,
  onProbe,
  onMakeDefault,
  onEdit,
  onRemove
}: {
  providers: ProviderConnection[];
  loading: boolean;
  canMutate: boolean;
  busy: string;
  onProbe: (p: ProviderConnection) => void;
  onMakeDefault: (p: ProviderConnection) => void;
  onEdit: (p: ProviderConnection) => void;
  onRemove: (p: ProviderConnection) => void;
}) {
  return (
    <Panel
      title="Connections"
      subtitle="Ordered with the default connection first. API keys are write-only. The embedded worker probes each connection (listing models) after changes and periodically; failed runs also schedule a probe."
    >
      {loading && providers.length === 0 ? (
        <Empty>Loading provider connections…</Empty>
      ) : providers.length === 0 ? (
        <Empty>
          No provider connections yet. Create one above to choose models and
          providers for agent runs.
        </Empty>
      ) : (
        <>
          <div className="sm:hidden">
            {providers.map(p => (
              <div key={p.id} className="border-b border-border py-1.5 last:border-b-0">
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1">
                      <strong className="truncate text-[13px] font-semibold leading-snug text-text-primary">
                        {p.name}
                      </strong>
                      {p.is_default && (
                        <Badge tone="var(--tone-blue-bright)">
                          <Star size={9} /> default
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1">
                      <Badge tone={p.kind === "anthropic" ? "#c084fc" : "var(--tone-slate)"}>
                        {kindLabel(p.kind)}
                      </Badge>
                      {p.has_api_key ? (
                        <Badge tone="var(--tone-green-strong)">
                          <KeyRound size={9} /> {p.api_key_hint}
                        </Badge>
                      ) : (
                        <Badge tone="var(--tone-amber-strong)">no key</Badge>
                      )}
                    </div>
                  </div>
                  <Badge tone={healthTone(p.health_status)} className="shrink-0">
                    {p.health_status}
                  </Badge>
                </div>
                <div className="mt-1 min-w-0 font-mono text-[10px] leading-snug text-text-secondary">
                  <div className="truncate" title={p.base_url}>
                    {p.base_url}
                  </div>
                  <div className="truncate text-text-muted">
                    {p.models.length === 0
                      ? "none listed"
                      : `${p.default_model || p.models[0]}${p.default_model ? " · default" : ""}${p.models.length > 1 ? ` · +${p.models.length - 1} more` : ""}`}
                  </div>
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-text-muted">
                  {p.last_checked_at
                    ? `checked ${fmtDate(p.last_checked_at)}`
                    : "not probed yet"}
                  {p.health_error && (
                    <span className="block line-clamp-2 break-words text-[var(--tone-error)]">
                      {p.health_error}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  {!p.is_default && (
                    <Btn
                      onClick={() => onMakeDefault(p)}
                      disabled={!canMutate || busy !== ""}
                      title="Use this connection for runs that do not choose one"
                    >
                      <Star size={11} /> Make default
                    </Btn>
                  )}
                  <Btn
                    onClick={() => onProbe(p)}
                    disabled={!canMutate || busy !== ""}
                    title="Queue a health probe now"
                  >
                    <RefreshCw size={11} />{" "}
                    {busy === `${p.id}:probe` ? "Queueing…" : "Probe"}
                  </Btn>
                  <Btn
                    onClick={() => onEdit(p)}
                    disabled={!canMutate || busy !== ""}
                  >
                    <Pencil size={11} /> Edit
                  </Btn>
                  <Btn
                    variant="danger"
                    onClick={() => onRemove(p)}
                    disabled={!canMutate || busy !== ""}
                    title="Delete connection"
                    aria-label="Delete connection"
                  >
                    <Trash2 size={11} />
                  </Btn>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[980px] border-collapse text-sm sm:text-base">
              <thead>
                <tr className="text-left text-text-muted">
                  <th className={TH}>Connection</th>
                  <th className={TH}>Health</th>
                  <th className={TH}>Base URL</th>
                  <th className={TH}>Models</th>
                  <th className={TH}>API key</th>
                  <th className={TH}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {providers.map(p => (
                  <tr key={p.id} className="border-t border-border align-top">
                    <td className={TD}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <strong className="text-sm sm:text-base font-semibold text-text-primary">
                          {p.name}
                        </strong>
                        {p.is_default && (
                          <Badge tone="var(--tone-blue-bright)">
                            <Star size={10} /> default
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1">
                        <Badge tone={p.kind === "anthropic" ? "#c084fc" : "var(--tone-slate)"}>
                          {kindLabel(p.kind)}
                        </Badge>
                      </div>
                    </td>
                    <td className={TD}>
                      <Badge tone={healthTone(p.health_status)}>
                        {p.health_status}
                      </Badge>
                      <div className="mt-1 text-sm sm:text-base text-text-muted">
                        {p.last_checked_at
                          ? `checked ${fmtDate(p.last_checked_at)}`
                          : "not probed yet"}
                      </div>
                      {p.health_error && (
                        <div
                          title={p.health_error}
                          className="mt-1 line-clamp-2 max-w-[190px] overflow-hidden text-ellipsis text-sm sm:text-base text-[var(--tone-error)]"
                        >
                          {p.health_error}
                        </div>
                      )}
                    </td>
                    <td className={`${TD} max-w-[240px] break-all font-mono text-text-secondary`}>
                      {p.base_url}
                    </td>
                    <td className={TD}>
                      {p.models.length === 0 ? (
                        <span className="text-text-muted">none listed</span>
                      ) : (
                        <span className="inline-flex flex-wrap gap-1">
                          {p.models.slice(0, 4).map(m => (
                            <Badge
                              key={m}
                              tone={
                                m === p.default_model
                                  ? "var(--tone-green-strong)"
                                  : "var(--tone-slate)"
                              }
                            >
                              {m}
                              {m === p.default_model ? " · default" : ""}
                            </Badge>
                          ))}
                          {p.models.length > 4 && (
                            <Badge>+{p.models.length - 4} more</Badge>
                          )}
                        </span>
                      )}
                    </td>
                    <td className={TD}>
                      {p.has_api_key ? (
                        <Badge tone="var(--tone-green-strong)">
                          <KeyRound size={10} /> saved {p.api_key_hint}
                        </Badge>
                      ) : (
                        <Badge tone="var(--tone-amber-strong)">no key</Badge>
                      )}
                    </td>
                    <td className={TD}>
                      <div className="flex flex-wrap gap-1.5">
                        {!p.is_default && (
                          <Btn
                            onClick={() => onMakeDefault(p)}
                            disabled={!canMutate || busy !== ""}
                            title="Use this connection for runs that do not choose one"
                          >
                            <Star size={12} /> Make default
                          </Btn>
                        )}
                        <Btn
                          onClick={() => onProbe(p)}
                          disabled={!canMutate || busy !== ""}
                          title="Queue a health probe now"
                        >
                          <RefreshCw size={12} />{" "}
                          {busy === `${p.id}:probe` ? "Queueing…" : "Probe"}
                        </Btn>
                        <Btn
                          onClick={() => onEdit(p)}
                          disabled={!canMutate || busy !== ""}
                        >
                          <Pencil size={12} /> Edit
                        </Btn>
                        <Btn
                          variant="danger"
                          onClick={() => onRemove(p)}
                          disabled={!canMutate || busy !== ""}
                          title="Delete connection"
                          aria-label="Delete connection"
                        >
                          <Trash2 size={12} />
                        </Btn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}
