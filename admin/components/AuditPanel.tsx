"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminAPI, AuditEntry } from "@/lib/api";
import { Empty, Panel, extractErr } from "@/components/ui";
import { Badge, Btn, TextInput, Toolbar } from "@/components/control-plane/shared";
import { AuditTable } from "@/components/console/audit/AuditTable";
import { RefreshCw } from "lucide-react";

export function AuditPanel() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await adminAPI.listAudit(150);
      setEntries(r.data.entries || []);
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(e =>
      [e.action, e.actor_email, e.target_type, e.target_id, e.reason].some(v => (v || "").toLowerCase().includes(q)),
    );
  }, [entries, query]);

  const changed = entries.filter(e => Object.keys((e.before as Record<string, unknown>) || {}).length > 0).length;

  return (
    <Panel
      title="Audit log"
      subtitle="Every control-plane and operator mutation is recorded with actor, target, reason and before/after snapshots. Secrets are redacted before storage."
      right={
        <Toolbar>
          <Badge>{entries.length} entries</Badge>
          <Btn onClick={() => void load()} disabled={loading}>
            <RefreshCw size={12} aria-hidden="true" /> {loading ? "Loading…" : "Refresh"}
          </Btn>
        </Toolbar>
      }
    >
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">{error}</div>}
      <div className="mb-2 flex flex-wrap items-center gap-1.5 sm:mb-2.5 sm:gap-2">
        <div className="w-full sm:w-[300px]">
          <TextInput
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filter by action, actor, target or reason…"
            aria-label="Filter audit entries"
          />
        </div>
        <span className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
          {filtered.length} shown · {changed} with before/after snapshots
        </span>
      </div>

      {filtered.length === 0 ? (
        <Empty>
          {entries.length === 0
            ? "No audit entries recorded yet. Create or change something in the control plane and it will appear here."
            : "No audit entries match this filter."}
        </Empty>
      ) : (
        <AuditTable entries={filtered} />
      )}
    </Panel>
  );
}
