const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'SFMono-Regular', Menlo, Consolas, monospace";

const CONNECTOR = "var(--seq-connector)";
const GATE = "var(--seq-gate-text)";
const APPROVE = "var(--seq-approve-connector)";

type NodeVariant = "stage" | "agent" | "gate";

type SequenceNodeData = {
  variant: NodeVariant;
  x: number;
  y: number;
  title: string;
  step: string;
  tag: string;
  body: [string, string];
  owner: string;
};

const NODES: SequenceNodeData[] = [
  {
    variant: "stage",
    x: 32,
    y: 90,
    title: "Inbound support text",
    step: "01 LISTEN",
    tag: "STAGE",
    body: ["“Where is my order?”", "“Can I change my address?”"],
    owner: "SIGNAL · SMS / IMESSAGE",
  },
  {
    variant: "agent",
    x: 260,
    y: 90,
    title: "Support Agent",
    step: "04 RESEARCH",
    tag: "AGENT",
    body: ["Reads order, contact and", "policy context via tools"],
    owner: "OWNER · SUPPORT AGENT",
  },
  {
    variant: "agent",
    x: 488,
    y: 90,
    title: "Draft reply",
    step: "07 DRAFT",
    tag: "AGENT",
    body: ["Drafts a grounded reply", "with the next steps"],
    owner: "OWNER · SUPPORT AGENT",
  },
  {
    variant: "gate",
    x: 488,
    y: 294,
    title: "Human approval",
    step: "09 APPROVE",
    tag: "GATE",
    body: ["Queued in Approvals until", "a teammate approves"],
    owner: "OWNER · HUMAN",
  },
  {
    variant: "agent",
    x: 260,
    y: 294,
    title: "Send and record",
    step: "10 EXECUTE",
    tag: "AGENT",
    body: ["Sends the reply and", "writes the outcome"],
    owner: "OWNER · OPERATIONS AGENT",
  },
  {
    variant: "stage",
    x: 32,
    y: 294,
    title: "Learn and keep context",
    step: "11 LEARN",
    tag: "STAGE",
    body: ["Saves memory, spans and", "an audit-ready trace"],
    owner: "OWNER · MOORCTLR",
  },
];

const TONES: Record<
  NodeVariant,
  { bg: string; stroke: string; strokeOpacity: number; label: string; body: string; muted: string }
> = {
  stage: {
    bg: "var(--seq-stage-bg)",
    stroke: "var(--seq-stage-stroke)",
    strokeOpacity: 0.6,
    label: "var(--seq-stage-text)",
    body: "var(--seq-node-body)",
    muted: "var(--seq-node-muted)",
  },
  agent: {
    bg: "var(--seq-agent-bg)",
    stroke: "var(--seq-agent-stroke)",
    strokeOpacity: 0.6,
    label: "var(--seq-agent-text)",
    body: "var(--seq-node-body)",
    muted: "var(--seq-node-muted)",
  },
  gate: {
    bg: "var(--seq-gate-bg)",
    stroke: "var(--seq-gate-stroke)",
    strokeOpacity: 0.65,
    label: "var(--seq-gate-text)",
    body: "var(--seq-gate-body)",
    muted: "var(--seq-gate-muted)",
  },
};

function SequenceNode({ node }: { node: SequenceNodeData }) {
  const tone = TONES[node.variant];
  const { x, y } = node;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="200"
        height="118"
        fill={tone.bg}
        stroke={tone.stroke}
        strokeOpacity={tone.strokeOpacity}
      />
      <rect x={x} y={y} width="3" height="118" fill={tone.stroke} />
      <text
        x={x + 16}
        y={y + 26}
        fontFamily={SANS}
        fontSize="13.5"
        fontWeight="600"
        fill="var(--seq-node-title)"
      >
        {node.title}
      </text>
      <text
        x={x + 186}
        y={y + 44}
        textAnchor="end"
        fontFamily={MONO}
        fontSize="8.5"
        letterSpacing="1"
        fill={tone.label}
      >
        {node.tag}
      </text>
      <text
        x={x + 16}
        y={y + 44}
        fontFamily={MONO}
        fontSize="9.5"
        letterSpacing="0.8"
        fill={tone.label}
      >
        {node.step}
      </text>
      <text
        x={x + 16}
        y={y + 70}
        fontFamily={SANS}
        fontSize="11.5"
        fill={tone.body}
      >
        {node.body[0]}
      </text>
      <text
        x={x + 16}
        y={y + 86}
        fontFamily={SANS}
        fontSize="11.5"
        fill={tone.body}
      >
        {node.body[1]}
      </text>
      <text
        x={x + 16}
        y={y + 107}
        fontFamily={MONO}
        fontSize="8.5"
        letterSpacing="0.6"
        fill={tone.muted}
      >
        {node.owner}
      </text>
    </g>
  );
}

function Connectors() {
  return (
    <>
      <line x1="232" y1="149" x2="252" y2="149" stroke={CONNECTOR} strokeWidth="1.5" />
      <polygon points="251,144 258,149 251,154" fill={CONNECTOR} />
      <line x1="460" y1="149" x2="480" y2="149" stroke={CONNECTOR} strokeWidth="1.5" />
      <polygon points="479,144 486,149 479,154" fill={CONNECTOR} />
      <line x1="588" y1="208" x2="588" y2="286" stroke={GATE} strokeWidth="1.5" />
      <polygon points="583,285 588,292 593,285" fill={GATE} />
      <text
        x="598"
        y="252"
        fontFamily={MONO}
        fontSize="9"
        letterSpacing="0.8"
        fill={GATE}
      >
        needs approval
      </text>
      <line x1="488" y1="353" x2="470" y2="353" stroke={APPROVE} strokeWidth="1.5" />
      <polygon points="471,348 464,353 471,358" fill={APPROVE} />
      <line x1="260" y1="353" x2="242" y2="353" stroke={CONNECTOR} strokeWidth="1.5" />
      <polygon points="243,348 236,353 243,358" fill={CONNECTOR} />
    </>
  );
}

type SequenceDiagramProps = {
  className?: string;
};

// Static SVG scene for the support reply workflow. Colours come from the
// --seq-* variables so the panel follows the dark and warm beige light themes.
export function SequenceDiagram({ className }: SequenceDiagramProps) {
  return (
    <svg
      viewBox="12 66 696 370"
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <Connectors />
      {NODES.map(node => (
        <SequenceNode key={node.step} node={node} />
      ))}
    </svg>
  );
}
