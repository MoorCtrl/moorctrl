type Tone = "ink" | "blue" | "green" | "amber" | "copper" | "muted";

const TONE: Record<Tone, string> = {
  ink: "text-[var(--theme-text)]",
  blue: "text-[var(--pg-suite-title)]",
  green: "text-[var(--pg-hero-h1)]",
  amber: "text-[var(--warning)]",
  copper: "text-[var(--copper-text)]",
  muted: "text-[var(--theme-text-3)]",
};

type Tile = { label: string; value: string; tone?: Tone; compact?: boolean };

const RUNTIME_META: { label: string; value: string }[] = [
  { label: "Model", value: "gpt-4.1-mini" },
  { label: "Provider", value: "OpenAI-compatible" },
  { label: "Prompt template", value: "moorctl-agent-v1" },
  { label: "Tools", value: "27 registered" },
  { label: "Memory scopes", value: "facts + turns" },
  { label: "Connections", value: "2 stored" },
];

const AGENT_TILES: Tile[] = [
  { label: "Agents", value: "4/4", tone: "blue" },
  { label: "Skills", value: "26", tone: "ink" },
  { label: "Teams", value: "2/2", tone: "blue" },
  { label: "Workflows", value: "5/5", tone: "ink" },
];

const PROVIDER_TILES: Tile[] = [
  { label: "Connections", value: "2", tone: "blue" },
  { label: "Healthy", value: "2", tone: "green" },
  { label: "Unhealthy", value: "0", tone: "green" },
  { label: "Default model", value: "gpt-4.1-mini", tone: "ink", compact: true },
];

const TODAY_TILES: Tile[] = [
  { label: "Runs", value: "248", tone: "blue" },
  { label: "Succeeded", value: "246", tone: "green" },
  { label: "Failed", value: "0", tone: "muted" },
  { label: "Tokens", value: "1.2M", tone: "blue" },
  { label: "Est. cost", value: "$4.80", tone: "copper" },
  { label: "Tool calls", value: "312", tone: "blue" },
  { label: "Turns stored", value: "248", tone: "ink" },
  { label: "Audit entries", value: "64", tone: "ink" },
];

const STATE_TILES: Tile[] = [
  { label: "Running traces", value: "3", tone: "blue" },
  { label: "Failed traces", value: "0", tone: "muted" },
  { label: "Pending jobs", value: "0", tone: "muted" },
  { label: "Dead jobs", value: "0", tone: "muted" },
  { label: "Pending events", value: "0", tone: "muted" },
  { label: "Dead events", value: "0", tone: "muted" },
  { label: "Unhealthy", value: "0", tone: "muted" },
  { label: "Approvals", value: "2", tone: "amber" },
];

function Tile({ tile }: { tile: Tile }) {
  return (
    <div className="min-w-0 border border-[var(--theme-border)] bg-[color-mix(in_srgb,var(--theme-surface-2)_58%,transparent)] px-2.5 py-2 sm:px-3 sm:py-2.5">
      <div className="truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-[var(--theme-text-3)] sm:text-[9.5px]">
        {tile.label}
      </div>
      <div
        className={`mt-1 truncate font-semibold leading-none tabular-nums ${
          tile.compact ? "text-[13px] sm:text-sm" : "text-lg sm:text-[21px]"
        } ${TONE[tile.tone ?? "ink"]}`}
      >
        {tile.value}
      </div>
    </div>
  );
}

function BlockHead({
  title,
  note,
  link,
}: {
  title: string;
  note?: string;
  link?: string;
}) {
  return (
    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h3 className="m-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--theme-text)] sm:text-[11px]">
          {title}
        </h3>
        {note && (
          <span className="text-[10px] text-[var(--theme-text-3)] sm:text-[11px]">{note}</span>
        )}
      </div>
      {link && (
        <span className="font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--pg-more-label)]">
          {link}
        </span>
      )}
    </div>
  );
}

/** Command Centre product visual shown on the welcome page. */
export function CommandCentrePreview() {
  return (
    <div className="relative overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3.5 font-pg text-[var(--theme-text)] sm:p-4 lg:p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,color-mix(in_srgb,var(--theme-indigo)_10%,transparent),transparent_70%)]"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xl font-semibold leading-tight tracking-[-0.02em] text-[var(--theme-text)] sm:text-2xl">
              Command Centre
            </div>
            <p className="m-0 mt-1.5 max-w-[540px] text-[11px] leading-relaxed text-[var(--theme-text-2)] sm:text-[13px]">
              Live operational state across the workspace.
            </p>
          </div>
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 border border-[color-mix(in_srgb,var(--success)_35%,transparent)] bg-[color-mix(in_srgb,var(--success)_10%,transparent)] px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-success sm:text-[10px]">
            <span className="h-1.5 w-1.5 animate-pulse bg-success" aria-hidden="true" />
            operational
          </span>
        </div>

        <div className="mt-4">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--theme-text)] sm:text-[11px]">
            One runtime · any provider
          </div>
          <p className="m-0 mt-1 max-w-[620px] text-[10px] leading-relaxed text-[var(--theme-text-2)] sm:text-[11.5px]">
            Stored provider connections and per-run model selection share the same runtime
            identity.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:flex-wrap sm:gap-x-4">
            {RUNTIME_META.map(item => (
              <div key={item.label} className="min-w-0">
                <div className="truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-[var(--theme-text-3)] sm:text-[9px]">
                  {item.label}
                </div>
                <div className="mt-0.5 truncate text-[11px] font-medium text-[var(--theme-text)] sm:text-[12px]">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2.5 font-mono text-[8.5px] leading-relaxed text-[var(--theme-text-3)] sm:text-[9.5px]">
            <span className="font-semibold text-[var(--theme-text-2)]">Runtime:</span> chat ·
            tool_calling · approval_gates · conversation_memory · durable_facts ·
            execution_traces · connected_tools · mcp
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="border border-[var(--theme-border)] border-l-2 border-l-[var(--warning)] p-3">
            <BlockHead title="AI agents & orchestration" link="Open operations →" />
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {AGENT_TILES.map(tile => (
                <Tile key={tile.label} tile={tile} />
              ))}
            </div>
          </div>
          <div className="border border-[var(--theme-border)] border-l-2 border-l-[var(--pg-more-label)] p-3">
            <BlockHead title="Model providers & health" link="Open providers →" />
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {PROVIDER_TILES.map(tile => (
                <Tile key={tile.label} tile={tile} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <BlockHead title="Today" note="Rolling 24 hours · zero means no matching records" />
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
            {TODAY_TILES.map(tile => (
              <Tile key={tile.label} tile={tile} />
            ))}
          </div>
        </div>

        <div className="mt-4">
          <BlockHead
            title="Operational state"
            note="Durable counts across traces, jobs, events, providers and approvals"
          />
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
            {STATE_TILES.map(tile => (
              <Tile key={tile.label} tile={tile} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
