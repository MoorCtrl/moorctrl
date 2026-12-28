import type { ReactNode } from "react";

export type FeatureArtKind =
  | "agents"
  | "workflows"
  | "memory"
  | "tools"
  | "governance"
  | "traces"
  | "imessage";

const INK = "var(--theme-text)";
const INK2 = "var(--theme-text-2)";
const MUTED = "var(--theme-text-3)";
const LINE = "var(--theme-border)";
const LINE_STRONG = "var(--theme-border-strong)";
const SURF = "var(--theme-surface)";
const SURF2 = "var(--theme-surface-2)";
const CYAN = "var(--theme-cyan)";
const INDIGO = "var(--theme-indigo)";
const ACCENT = "var(--theme-accent)";
const SUCCESS = "var(--success)";
const WARNING = "var(--warning)";
const INFO = "var(--info)";

const tint = (color: string, pct: number) =>
  `color-mix(in srgb, ${color} ${pct}%, transparent)`;

function Txt({
  x,
  y,
  children,
  size = 11,
  fill = INK2,
  mono = false,
  weight = 500,
  anchor = "start",
  spacing,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  mono?: boolean;
  weight?: number | string;
  anchor?: "start" | "middle" | "end";
  spacing?: string | number;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      fontWeight={weight}
      textAnchor={anchor}
      letterSpacing={spacing}
      className={mono ? "font-mono" : undefined}
    >
      {children}
    </text>
  );
}

function Check({ x, y, color = SUCCESS }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={7} cy={7} r={6} fill="none" stroke={color} strokeWidth={1.4} />
      <path
        d="M4.1 7.1l1.9 1.9 3.6-3.9"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="square"
      />
    </g>
  );
}

function Clock({ x, y, color = WARNING }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={7} cy={7} r={6} fill="none" stroke={color} strokeWidth={1.4} />
      <path d="M7 3.8V7l2.2 1.4" fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="square" />
    </g>
  );
}

function ArtFrame({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 560 360"
      role="img"
      aria-label={label}
      className="block h-auto w-full font-pg"
    >
      <defs>
        <radialGradient id={id} cx="82%" cy="0%" r="90%">
          <stop offset="0%" stopColor={INDIGO} stopOpacity="0.18" />
          <stop offset="55%" stopColor={CYAN} stopOpacity="0.06" />
          <stop offset="100%" stopColor={SURF} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="560" height="360" fill={SURF} />
      <rect width="560" height="360" fill={`url(#${id})`} />
      {children}
      <rect x="0.5" y="0.5" width="559" height="359" fill="none" stroke={LINE} />
    </svg>
  );
}

function AgentsArtwork() {
  const members = [
    { y: 92, initials: "AN", name: "Analyst", role: "Researcher · stage 04", color: ACCENT },
    { y: 174, initials: "WR", name: "Writer", role: "Editor · stage 07", color: CYAN },
  ];
  return (
    <ArtFrame
      id="art-agents"
      label="AI team Research pod with two agent members, a permission ceiling and combined guardrails"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        AGENTS &amp; TEAMS
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        Research pod
      </Txt>
      <circle cx={477} cy={51} r={3} fill={SUCCESS} />
      <Txt x={487} y={55} size={9.5} mono fill={SUCCESS} spacing="1">
        ACTIVE
      </Txt>

      <rect x={28} y={78} width={504} height={254} fill={SURF2} stroke={LINE} />

      {members.map(member => (
        <g key={member.name}>
          <rect x={44} y={member.y} width={228} height={68} fill={SURF} stroke={LINE} />
          <rect
            x={58}
            y={member.y + 19}
            width={30}
            height={30}
            fill={tint(member.color, 16)}
            stroke={tint(member.color, 38)}
          />
          <Txt x={73} y={member.y + 38} size={10} mono fill={member.color} weight={600} anchor="middle">
            {member.initials}
          </Txt>
          <Txt x={100} y={member.y + 30} size={13} fill={INK} weight={600}>
            {member.name}
          </Txt>
          <Txt x={100} y={member.y + 47} size={10.5} fill={MUTED}>
            {member.role}
          </Txt>
          <circle cx={248} cy={member.y + 25} r={2.5} fill={SUCCESS} />
        </g>
      ))}

      <rect x={286} y={92} width={230} height={68} fill={SURF} stroke={LINE} />
      <Txt x={300} y={112} size={8.5} mono fill={MUTED} spacing="1">
        PERMISSION CEILING
      </Txt>
      <rect x={300} y={123} width={102} height={22} fill={tint(ACCENT, 12)} />
      <Txt x={351} y={138} size={9} mono fill={ACCENT} anchor="middle">
        ai:research.web
      </Txt>
      <rect x={410} y={123} width={92} height={22} fill={tint(ACCENT, 12)} />
      <Txt x={456} y={138} size={9} mono fill={ACCENT} anchor="middle">
        ai:memory.read
      </Txt>

      <rect x={286} y={174} width={230} height={68} fill={SURF} stroke={LINE} />
      <Txt x={300} y={194} size={8.5} mono fill={MUTED} spacing="1">
        GUARDRAILS
      </Txt>
      <circle cx={303} cy={212} r={2.5} fill={WARNING} />
      <Txt x={314} y={216} size={10.5} fill={INK2}>
        Human approval required
      </Txt>
      <circle cx={303} cy={229} r={2.5} fill={MUTED} />
      <Txt x={314} y={233} size={10.5} fill={MUTED}>
        2 actions / day · SMS allowlist
      </Txt>

      <Txt x={44} y={290} size={9} mono fill={MUTED} spacing="1">
        HANDOFF
      </Txt>
      <line x1={108} y1={287} x2={480} y2={287} stroke={LINE_STRONG} />
      <polygon points="480,283 488,287 480,291" fill={MUTED} />
      <circle cx={152} cy={287} r={3} fill={ACCENT} />
      <circle cx={382} cy={287} r={3} fill={CYAN} />
      <Txt x={44} y={316} size={10} fill={MUTED}>
        Ordered members · handoff rules · stricter-bound guardrails
      </Txt>
    </ArtFrame>
  );
}

function WorkflowArtwork() {
  const nodes = [
    { x: 34, y: 106, kind: "SIGNAL", title: "Inbound message", step: "01 · LISTEN", color: INFO },
    { x: 209, y: 106, kind: "AI AGENT", title: "Triage Agent", step: "04 · RESEARCH", color: SUCCESS },
    { x: 384, y: 106, kind: "ACTION", title: "Draft reply", step: "07 · DRAFT", color: ACCENT },
    { x: 384, y: 212, kind: "GATE", title: "Human approval", step: "09 · APPROVE", color: WARNING },
    { x: 209, y: 212, kind: "AI AGENT", title: "Send reply", step: "10 · EXECUTE", color: SUCCESS },
    { x: 34, y: 212, kind: "STAGE", title: "Log & learn", step: "11 · LEARN", color: INFO },
  ];
  return (
    <ArtFrame
      id="art-workflows"
      label="Visual workflow canvas with an inbound signal, triage agent, draft reply, approval gate, send action and log stage"
    >
      <defs>
        <pattern id="wf-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill={LINE_STRONG} />
        </pattern>
      </defs>
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        WORKFLOW SEQUENCE
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        Customer onboarding
      </Txt>
      <rect x={437} y={35} width={95} height={22} fill={tint(SUCCESS, 12)} />
      <circle cx={449} cy={46} r={2.5} fill={SUCCESS} />
      <Txt x={456} y={50} size={8.5} mono fill={SUCCESS} spacing="0.6">
        PUBLISHED · V3
      </Txt>

      <rect x={28} y={78} width={504} height={254} fill={SURF2} stroke={LINE} />
      <rect x={29} y={79} width={502} height={252} fill="url(#wf-dots)" opacity={0.65} />

      {nodes.map(node => (
        <g key={node.step}>
          <rect x={node.x} y={node.y} width={142} height={70} fill={SURF} stroke={tint(node.color, 48)} />
          <rect x={node.x} y={node.y} width={3} height={70} fill={node.color} />
          <Txt x={node.x + 14} y={node.y + 21} size={8.5} mono fill={node.color} spacing="1" weight={600}>
            {node.kind}
          </Txt>
          <Txt x={node.x + 14} y={node.y + 42} size={12.5} fill={INK} weight={600}>
            {node.title}
          </Txt>
          <Txt x={node.x + 14} y={node.y + 58} size={8.5} mono fill={MUTED}>
            {node.step}
          </Txt>
        </g>
      ))}

      <line x1={176} y1={141} x2={209} y2={141} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="207,137 214,141 207,145" fill={MUTED} />
      <line x1={351} y1={141} x2={384} y2={141} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="382,137 389,141 382,145" fill={MUTED} />

      <line x1={455} y1={176} x2={455} y2={212} stroke={WARNING} strokeWidth={1.4} />
      <polygon points="451,210 455,217 459,210" fill={WARNING} />
      <Txt x={463} y={197} size={8.5} mono fill={WARNING}>
        needs approval
      </Txt>

      <line x1={384} y1={247} x2={351} y2={247} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="353,243 346,247 353,251" fill={MUTED} />
      <line x1={209} y1={247} x2={176} y2={247} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="178,243 171,247 178,251" fill={MUTED} />
    </ArtFrame>
  );
}

function MemoryArtwork() {
  const facts = [
    { y: 124, key: "preferred_currency", value: "EUR", tag: "user", color: ACCENT },
    { y: 176, key: "delivery_window", value: "14:00–16:00", tag: "contact", color: CYAN },
    { y: 228, key: "locale", value: "en-GB", tag: "contact", color: CYAN },
  ];
  const memoryTools = [
    { y: 202, label: "recall_memory", color: SUCCESS },
    { y: 226, label: "search_memory", color: SUCCESS },
    { y: 250, label: "store_memory", color: ACCENT },
  ];
  return (
    <ArtFrame
      id="art-memory"
      label="Memory Explorer showing durable facts, session turns and memory tools"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        MEMORY EXPLORER
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        Durable memory
      </Txt>
      <rect x={453} y={35} width={79} height={22} fill={SURF2} stroke={LINE} />
      <Txt x={492} y={50} size={8.5} mono fill={MUTED} anchor="middle" spacing="0.6">
        2 SCOPES
      </Txt>

      <rect x={28} y={80} width={504} height={252} fill={SURF2} stroke={LINE} />
      <Txt x={44} y={112} size={8.5} mono fill={MUTED} spacing="1">
        DURABLE FACTS
      </Txt>

      {facts.map(fact => (
        <g key={fact.key}>
          <rect x={44} y={fact.y} width={300} height={44} fill={SURF} stroke={LINE} />
          <Txt x={56} y={fact.y + 16} size={8.5} mono fill={MUTED} spacing="0.6">
            {fact.key}
          </Txt>
          <Txt x={56} y={fact.y + 34} size={12} fill={INK} weight={600}>
            {fact.value}
          </Txt>
          <Txt x={330} y={fact.y + 27} size={8.5} mono fill={fact.color} anchor="end" spacing="0.6">
            {fact.tag.toUpperCase()}
          </Txt>
        </g>
      ))}
      <Txt x={44} y={300} size={9.5} fill={MUTED}>
        Upserted by normalized key · injected into the prompt when relevant
      </Txt>

      <rect x={358} y={96} width={158} height={220} fill={SURF} stroke={LINE} />
      <Txt x={372} y={116} size={8.5} mono fill={MUTED} spacing="1">
        SESSION TURNS
      </Txt>
      <Txt x={372} y={142} size={17} fill={INK} weight={600}>
        12 turns
      </Txt>
      <Txt x={372} y={158} size={9.5} fill={MUTED}>
        last turn 2m ago
      </Txt>
      <line x1={372} y1={172} x2={502} y2={172} stroke={LINE} />
      <Txt x={372} y={190} size={8.5} mono fill={MUTED} spacing="1">
        MEMORY TOOLS
      </Txt>
      {memoryTools.map(tool => (
        <g key={tool.label}>
          <Check x={372} y={tool.y - 6} color={tool.color} />
          <Txt x={392} y={tool.y + 7} size={9.5} mono fill={INK2}>
            {tool.label}
          </Txt>
        </g>
      ))}
      <Txt x={372} y={292} size={9} fill={MUTED}>
        permission-gated tools
      </Txt>
    </ArtFrame>
  );
}

function ToolsArtwork() {
  return (
    <ArtFrame
      id="art-tools"
      label="Tool Registry with a connected HTTP tool, an MCP server and permission-filtered tool access"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        TOOL REGISTRY
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        Connected tools
      </Txt>
      <rect x={454} y={35} width={78} height={22} fill={SURF2} stroke={LINE} />
      <Txt x={493} y={50} size={8.5} mono fill={MUTED} anchor="middle" spacing="0.6">
        2 REGISTERED
      </Txt>

      <rect x={28} y={84} width={242} height={140} fill={SURF2} stroke={LINE} />
      <Txt x={44} y={108} size={8.5} mono fill={CYAN} spacing="1" weight={600}>
        HTTP
      </Txt>
      <Txt x={44} y={132} size={15} fill={INK} weight={600}>
        Order lookup
      </Txt>
      <Txt x={44} y={151} size={10.5} fill={MUTED}>
        GET · JSON Schema parameters
      </Txt>
      <rect x={44} y={170} width={104} height={22} fill={tint(ACCENT, 12)} />
      <Txt x={96} y={185} size={9} mono fill={ACCENT} anchor="middle">
        ai:tool.invoke
      </Txt>
      <rect x={156} y={170} width={64} height={22} fill="none" stroke={LINE_STRONG} />
      <Txt x={188} y={185} size={9.5} fill={INK2} anchor="middle">
        Test tool
      </Txt>
      <Txt x={44} y={210} size={8.5} mono fill={MUTED}>
        POST / GET · ENCRYPTED HEADERS
      </Txt>

      <rect x={290} y={84} width={242} height={140} fill={SURF2} stroke={LINE} />
      <Txt x={306} y={108} size={8.5} mono fill={ACCENT} spacing="1" weight={600}>
        MCP SERVER
      </Txt>
      <Txt x={306} y={132} size={15} fill={INK} weight={600}>
        Warehouse MCP
      </Txt>
      <Txt x={306} y={151} size={10.5} fill={MUTED}>
        Streamable HTTP · 8 tools
      </Txt>
      <rect x={306} y={170} width={104} height={22} fill={tint(ACCENT, 12)} />
      <Txt x={358} y={185} size={9} mono fill={ACCENT} anchor="middle">
        ai:tool.invoke
      </Txt>
      <rect x={418} y={170} width={64} height={22} fill="none" stroke={LINE_STRONG} />
      <Txt x={450} y={185} size={9.5} fill={INK2} anchor="middle">
        Refresh
      </Txt>
      <Txt x={306} y={210} size={8.5} mono fill={MUTED}>
        6 OF 8 TOOLS ENABLED
      </Txt>

      <rect x={28} y={240} width={504} height={78} fill={tint(INDIGO, 10)} stroke={LINE} />
      <Check x={44} y={258} color={ACCENT} />
      <Txt x={70} y={266} size={12.5} fill={INK} weight={600}>
        Permission-filtered tools
      </Txt>
      <Txt x={44} y={292} size={10.5} fill={MUTED}>
        Only tools covered by the agent&apos;s effective permissions are offered to the model.
      </Txt>
    </ArtFrame>
  );
}

function GovernanceArtwork() {
  const checks: { key: string; value: string; result: "pass" | "approval" }[] = [
    { key: "target", value: "Agent · Hotel Concierge", result: "pass" },
    { key: "agent_status", value: "active", result: "pass" },
    { key: "skill", value: "Approved message send", result: "pass" },
    { key: "permission", value: "ai:message.send granted", result: "pass" },
    { key: "channel_guardrail", value: "sms in allowlist", result: "pass" },
    { key: "guardrail", value: "human approval required", result: "approval" },
  ];
  return (
    <ArtFrame
      id="art-governance"
      label="Policy checks showing explainable authorization decisions and an allowed-with-approval verdict"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        POLICY CHECKS
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        ai:message.send
      </Txt>
      <rect x={391} y={35} width={141} height={22} fill={tint(WARNING, 13)} />
      <circle cx={403} cy={46} r={2.5} fill={WARNING} />
      <Txt x={410} y={50} size={8.5} mono fill={WARNING} spacing="0.5">
        ALLOWED WITH APPROVAL
      </Txt>

      <rect x={28} y={80} width={504} height={252} fill={SURF2} stroke={LINE} />
      {checks.map((check, index) => {
        const y = 104 + index * 34;
        const pass = check.result === "pass";
        return (
          <g key={check.key}>
            {pass ? <Check x={44} y={y - 4} /> : <Clock x={44} y={y - 4} />}
            <Txt x={68} y={y + 4} size={8.5} mono fill={MUTED} spacing="0.8">
              {check.key}
            </Txt>
            <Txt x={68} y={y + 19} size={11.5} fill={INK2}>
              {check.value}
            </Txt>
            <Txt
              x={514}
              y={y + 11}
              size={8.5}
              mono
              fill={pass ? SUCCESS : WARNING}
              weight={600}
              anchor="end"
              spacing="0.8"
            >
              {pass ? "PASS" : "APPROVAL"}
            </Txt>
          </g>
        );
      })}
      <line x1={44} y1={294} x2={516} y2={294} stroke={LINE} />
      <Txt x={44} y={316} size={11} fill={INK} weight={600}>
        Allowed with human approval
      </Txt>
      <Txt x={516} y={316} size={8.5} mono fill={MUTED} anchor="end" spacing="0.8">
        6 CHECKS EXPLAINED
      </Txt>
    </ArtFrame>
  );
}

function TracesArtwork() {
  const bars = [
    { label: "ingest", x: 150, w: 66, y: 108, color: INFO },
    { label: "classify", x: 170, w: 82, y: 136, color: CYAN },
    { label: "policy", x: 204, w: 74, y: 164, color: ACCENT },
    { label: "draft", x: 252, w: 132, y: 192, color: SUCCESS },
    { label: "review", x: 300, w: 92, y: 220, color: WARNING },
    { label: "action", x: 384, w: 96, y: 248, color: ACCENT },
  ];
  return (
    <ArtFrame
      id="art-traces"
      label="Execution trace waterfall with eleven stages, spans, token usage and a completed job queue"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        EXECUTION TRACE
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        agent.run.completed
      </Txt>
      <circle cx={467} cy={51} r={3} fill={SUCCESS} />
      <Txt x={477} y={55} size={9.5} mono fill={SUCCESS} spacing="1">
        SUCCESS
      </Txt>

      <rect x={28} y={80} width={504} height={252} fill={SURF2} stroke={LINE} />
      <Txt x={44} y={102} size={8.5} mono fill={MUTED} spacing="1">
        WATERFALL · 11 STAGES
      </Txt>
      <Txt x={516} y={102} size={8.5} mono fill={MUTED} anchor="end" spacing="0.8">
        24 SPANS
      </Txt>

      {bars.map(bar => (
        <g key={bar.label}>
          <Txt x={44} y={bar.y + 10} size={9} mono fill={MUTED}>
            {bar.label}
          </Txt>
          <rect x={bar.x} y={bar.y} width={bar.w} height={13} fill={tint(bar.color, 30)} />
          <rect x={bar.x} y={bar.y} width={3} height={13} fill={bar.color} />
        </g>
      ))}

      <line x1={44} y1={280} x2={516} y2={280} stroke={LINE} />
      <Txt x={44} y={302} size={8.5} mono fill={MUTED} spacing="0.5">
        1,284 TOKENS · $0.0021 · 2.4S
      </Txt>
      <Check x={412} y={289} color={SUCCESS} />
      <Txt x={432} y={301} size={9.5} fill={INK2}>
        0 retries · audited
      </Txt>
    </ArtFrame>
  );
}

function ImessageArtwork() {
  const steps = [
    { x: 44, y: 116, kind: "TRIGGER", title: "Inbound iMessage", step: "01 · LISTEN", color: INFO },
    { x: 186, y: 116, kind: "AI AGENT", title: "Support Agent", step: "04 · RESEARCH", color: SUCCESS },
    { x: 44, y: 206, kind: "GATE", title: "Approval gate", step: "09 · APPROVE", color: WARNING },
    { x: 186, y: 206, kind: "ACTION", title: "Send reply", step: "10 · EXECUTE", color: ACCENT },
  ];
  return (
    <ArtFrame
      id="art-imessage"
      label="Workflow from an inbound iMessage through an agent and approval gate to an approved reply"
    >
      <Txt x={28} y={30} size={9} mono fill={CYAN} spacing="1.4" weight={600}>
        FROM WORKFLOW TO IMESSAGE
      </Txt>
      <Txt x={28} y={57} size={19} fill={INK} weight={600}>
        Approval-gated reply
      </Txt>
      <circle cx={462} cy={51} r={3} fill={SUCCESS} />
      <Txt x={472} y={55} size={9.5} mono fill={SUCCESS} spacing="1">
        REPLY SENT
      </Txt>

      <rect x={28} y={78} width={504} height={254} fill={SURF2} stroke={LINE} />
      <Txt x={44} y={102} size={8.5} mono fill={MUTED} spacing="1">
        WORKFLOW SEQUENCE
      </Txt>

      {steps.map(step => (
        <g key={step.step}>
          <rect x={step.x} y={step.y} width={118} height={66} fill={SURF} stroke={tint(step.color, 46)} />
          <rect x={step.x} y={step.y} width={3} height={66} fill={step.color} />
          <Txt x={step.x + 12} y={step.y + 20} size={8} mono fill={step.color} spacing="0.8" weight={600}>
            {step.kind}
          </Txt>
          <Txt x={step.x + 12} y={step.y + 39} size={11.5} fill={INK} weight={600}>
            {step.title}
          </Txt>
          <Txt x={step.x + 12} y={step.y + 54} size={8} mono fill={MUTED}>
            {step.step}
          </Txt>
        </g>
      ))}

      <line x1={162} y1={149} x2={186} y2={149} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="184,145 191,149 184,153" fill={MUTED} />
      <path d="M245 182 V194 H103 V206" fill="none" stroke={MUTED} strokeWidth={1.4} />
      <polygon points="99,204 103,210 107,204" fill={MUTED} />
      <line x1={162} y1={239} x2={186} y2={239} stroke={MUTED} strokeWidth={1.4} />
      <polygon points="184,235 191,239 184,243" fill={MUTED} />
      <line x1={304} y1={239} x2={324} y2={239} stroke={ACCENT} strokeWidth={1.4} />
      <polygon points="322,235 329,239 322,243" fill={ACCENT} />

      <Txt x={44} y={313} size={9.5} fill={MUTED}>
        Inbound text · agent draft · human approval · iMessage sent
      </Txt>

      <rect x={326} y={94} width={190} height={222} fill={SURF} stroke={LINE} />
      <Txt x={340} y={116} size={8.5} mono fill={SUCCESS} spacing={1} weight={600}>
        IMESSAGE
      </Txt>
      <Txt x={502} y={116} size={8} mono fill={MUTED} anchor="end" spacing={0.8}>
        PHOTON
      </Txt>
      <line x1={340} y1={126} x2={502} y2={126} stroke={LINE} />

      <rect x={340} y={140} width={112} height={36} fill={SURF2} stroke={LINE} />
      <Txt x={350} y={162} size={10.5} fill={INK2}>
        Where is my order?
      </Txt>
      <rect x={380} y={190} width={122} height={36} fill={tint(ACCENT, 18)} stroke={tint(ACCENT, 42)} />
      <Txt x={390} y={212} size={10.5} fill={INK} weight={600}>
        It ships today.
      </Txt>
      <rect x={380} y={238} width={122} height={30} fill={tint(SUCCESS, 14)} stroke={tint(SUCCESS, 36)} />
      <Txt x={390} y={257} size={9.5} fill={SUCCESS} weight={600}>
        Tracking sent.
      </Txt>

      <Check x={340} y={282} color={SUCCESS} />
      <Txt x={360} y={291} size={9.5} fill={INK2}>
        Approved by a human
      </Txt>
    </ArtFrame>
  );
}

const ARTWORKS: Record<FeatureArtKind, () => ReactNode> = {
  agents: AgentsArtwork,
  workflows: WorkflowArtwork,
  memory: MemoryArtwork,
  tools: ToolsArtwork,
  governance: GovernanceArtwork,
  traces: TracesArtwork,
  imessage: ImessageArtwork,
};

export function FeatureArtwork({ kind }: { kind: FeatureArtKind }) {
  const Art = ARTWORKS[kind];
  return <Art />;
}
