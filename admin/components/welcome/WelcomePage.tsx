"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Cloud,
  GitBranch,
  MessageSquare,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { CommandCentrePreview } from "./CommandCentrePreview";
import { FeatureArtwork, type FeatureArtKind } from "./FeatureArtwork";
import { WorkflowSequenceDemo } from "./WorkflowSequenceDemo";
import {
  WELCOME_NAV_LINKS,
  WelcomeBrand,
  WelcomeHeader,
} from "./WelcomeHeader";

const SECTION = "mx-auto w-full max-w-[1180px] px-4 sm:px-4 lg:px-4";
const EYEBROW =
  "m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--pg-more-label)]";
const H2_BASE =
  "mt-2.5 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2.35rem]";
const H2_BLUE = `${H2_BASE} text-[var(--pg-suite-title)]`;
const H2_GREEN = `${H2_BASE} text-[var(--pg-hero-h1)]`;
const LEAD = "mt-4 max-w-[560px] text-base leading-relaxed text-[var(--pg-hero-p)] sm:text-[17px]";
const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 bg-[var(--btn-primary-bg)] px-4 py-3 text-sm font-semibold text-white no-underline transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[var(--btn-primary-hover)]";

const ICON_TONES = {
  indigo: "text-[var(--pg-suite-title)]",
  cyan: "text-[var(--pg-more-label)]",
  green: "text-[var(--pg-hero-h1)]",
  amber: "text-[var(--warning)]",
  copper: "text-[var(--copper-text)]",
} as const;

type IconTone = keyof typeof ICON_TONES;

const TRUST_ITEMS: { icon: LucideIcon; tone: IconTone; title: string; body: string }[] = [
  {
    icon: Cloud,
    tone: "indigo",
    title: "Any model",
    body: "OpenAI-compatible, Anthropic or local.",
  },
  {
    icon: Wrench,
    tone: "cyan",
    title: "Any tool",
    body: "HTTP tools and MCP servers.",
  },
  {
    icon: MessageSquare,
    tone: "green",
    title: "Any channel",
    body: "SMS, iMessage, WhatsApp and email.",
  },
  {
    icon: ShieldCheck,
    tone: "copper",
    title: "Every action",
    body: "Permissions, approvals and audit.",
  },
];

const FEATURES: {
  icon: LucideIcon;
  tone: IconTone;
  title: string;
  body: string;
  art: FeatureArtKind;
}[] = [
  {
    icon: Bot,
    tone: "indigo",
    title: "AI agents",
    body: "Define agents with roles, skills, AI permissions and guardrails. Compose them into teams with handoffs and a shared permission ceiling.",
    art: "agents",
  },
  {
    icon: GitBranch,
    tone: "cyan",
    title: "Workflows",
    body: "Compose visual workflows with stages, agents, teams and approval gates. Every save is versioned; publishing checks that every block is ready.",
    art: "workflows",
  },
  {
    icon: Brain,
    tone: "green",
    title: "Memory",
    body: "Persist conversation turns and durable facts across runs through permission-gated memory tools, and inspect them in the Memory Explorer.",
    art: "memory",
  },
  {
    icon: Wrench,
    tone: "cyan",
    title: "Tools & MCP",
    body: "Register custom HTTP tools or connect remote MCP servers. Each declares the AI permissions it needs and runs only for agents granted them.",
    art: "tools",
  },
  {
    icon: ShieldCheck,
    tone: "copper",
    title: "Permissions & governance",
    body: "Grant explicit AI capabilities, enforce team ceilings and block operator escalation. Test every permission decision in the built-in simulator.",
    art: "governance",
  },
  {
    icon: Activity,
    tone: "green",
    title: "Traces, jobs & audit",
    body: "Inspect every run with spans, tool calls, tokens and cost. Jobs retry, events replay and every mutation keeps a before-and-after audit snapshot.",
    art: "traces",
  },
  {
    icon: MessageSquare,
    tone: "green",
    title: "From Workflow to iMessage",
    body: "An inbound iMessage starts a workflow, an agent drafts the reply and Photon sends it after approval.",
    art: "imessage",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Create your organization",
    body: "Sign in, open Get started and create an isolated workspace with built-in skills and the canonical workflow.",
  },
  {
    n: "02",
    title: "Connect models & channels",
    body: "Choose any provider or local model. Add Photon for SMS, iMessage or email.",
  },
  {
    n: "03",
    title: "Compose agents & workflows",
    body: "Attach skills, grant only the permissions needed and publish when checks pass.",
  },
  {
    n: "04",
    title: "Run, approve & observe",
    body: "Run agents, approve drafts and inspect every trace, job and audit entry.",
  },
];

const SECURITY_POINTS = [
  {
    title: "Least-privilege permissions",
    body: "Agents receive only the capabilities and tools they need, never more.",
  },
  {
    title: "Human approvals",
    body: "Sensitive actions wait in an approval queue until a person approves.",
  },
  {
    title: "Full audit trail",
    body: "Every run, tool call and memory change is traced and recorded.",
  },
  {
    title: "Encrypted secrets",
    body: "Provider and channel keys are encrypted at rest and never exposed.",
  },
];

const STEP_TONES = [
  "text-[var(--pg-more-label)]",
  "text-[var(--pg-suite-title)]",
  "text-[var(--pg-hero-h1)]",
  "text-[var(--copper-text)]",
];

const FOOTER_PROJECT_LINKS = [
  { href: "https://github.com/MoorCtrl/moorctrl", label: "GitHub repository" },
  { href: "https://github.com/MoorCtrl/moorctrl/blob/main/docs/architecture.md", label: "Architecture" },
  { href: "https://github.com/MoorCtrl/moorctrl/blob/main/docs/security-model.md", label: "Security model" },
  { href: "https://github.com/MoorCtrl/moorctrl/blob/main/docs/api.md", label: "API reference" },
];

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className={`${SECTION} grid items-center gap-4 pb-4 pt-4 sm:pb-4 sm:pt-4 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-4 lg:pb-4 lg:pt-4`}
      >
        <div className="min-w-0">
          <h1 className="text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.04em] text-[var(--pg-hero-h1)] sm:text-5xl lg:text-[3.35rem]">
            The open-source control plane for AI agents.
          </h1>

          <p className="mt-4 max-w-[560px] text-base leading-relaxed text-[var(--pg-hero-p)] sm:mt-4 sm:text-lg">
            Define agents, skills, teams and visual workflows. Connect any model, tool or
            channel, with least-privilege permissions, human approvals, durable memory and
            an audit trail for every run, tool call and memory change.
          </p>

          <div className="mt-4 flex">
            <Link href="/login" className={PRIMARY_BTN}>
              Sign in
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-[13px] text-pg-muted">
            <li className="inline-flex items-center gap-1.5">
              <Check size={14} className="shrink-0 text-[var(--pg-hero-h1)]" aria-hidden="true" />
              Open source · MIT license
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check size={14} className="shrink-0 text-[var(--pg-more-label)]" aria-hidden="true" />
              One Go binary + PostgreSQL
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check size={14} className="shrink-0 text-[var(--pg-suite-title)]" aria-hidden="true" />
              Self-hosted in minutes
            </li>
          </ul>
        </div>

        <div className="min-w-0">
          <WorkflowSequenceDemo />
        </div>
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <section aria-label="Platform highlights" className={`${SECTION} pb-4 sm:pb-4`}>
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_ITEMS.map(item => (
          <div key={item.title} className="flex items-start gap-3">
            <item.icon
              size={18}
              strokeWidth={1.8}
              className={`mt-0.5 shrink-0 ${ICON_TONES[item.tone]}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-pg-ink">{item.title}</div>
              <p className="m-0 mt-1 text-[13px] leading-relaxed text-[var(--pg-hero-p)]">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CommandCentreSection() {
  return (
    <section id="command-centre" className="scroll-mt-20 py-4 sm:py-4 lg:py-4">
      <div className={SECTION}>
        <div>
          <p className={EYEBROW}>Command Centre</p>
          <h2 className={`${H2_BLUE} xl:whitespace-nowrap`}>
            Your whole agent operation, in one view.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--copper-text)] sm:text-[17px] xl:whitespace-nowrap">
            Monitor providers, agent activity, memory, jobs and approvals in real time.
          </p>
        </div>

        <div className="mt-4 sm:mt-4">
          <CommandCentrePreview />
        </div>
      </div>
    </section>
  );
}

function Features() {
  // Single-open hover accordion: hovering, focusing or clicking a row opens it
  // and automatically closes whichever row was open before.
  const [openFeature, setOpenFeature] = useState(0);

  return (
    <section id="platform" className="scroll-mt-20 py-4 sm:py-4 lg:py-4">
      <div className={`${SECTION} grid gap-4 xl:grid-cols-[minmax(0,1.68fr)_minmax(0,1fr)] xl:items-start xl:gap-4`}>
        <div className="min-w-0">
          <div>
            <p className={EYEBROW}>What&apos;s inside</p>
            <h2 className="mt-2.5 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--pg-suite-title)] sm:text-[2.1rem] xl:whitespace-nowrap">
              A complete control plane for agents.
            </h2>
            <p className={LEAD}>
              One control plane to define agents, skills and workflows, enforce permissions
              and approvals, and audit every run, tool call and memory change.
            </p>
          </div>

          <div className="mt-4 sm:mt-4">
            {FEATURES.map((feature, index) => {
              const open = openFeature === index;
              return (
                <div
                  key={feature.title}
                  onMouseEnter={() => setOpenFeature(index)}
                  className="py-4 sm:py-4"
                >
                  <button
                    type="button"
                    id={`feature-trigger-${index}`}
                    aria-expanded={open}
                    aria-controls={`feature-panel-${index}`}
                    onClick={() => setOpenFeature(index)}
                    onFocus={() => setOpenFeature(index)}
                    className="group flex w-full cursor-pointer items-center gap-3 bg-transparent p-0 text-left sm:gap-4"
                  >
                    <feature.icon
                      size={18}
                      strokeWidth={1.8}
                      className={`shrink-0 transition-opacity duration-200 ${ICON_TONES[feature.tone]} ${
                        open ? "opacity-100" : "opacity-55"
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`min-w-0 flex-1 text-lg font-semibold leading-snug tracking-[-0.02em] transition-colors duration-200 sm:text-2xl ${
                        open ? "text-[var(--pg-suite-title)]" : "text-pg-ink-2 group-hover:text-pg-ink"
                      }`}
                    >
                      {feature.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`shrink-0 font-mono text-base leading-none transition-[transform,color] duration-200 ${
                        open ? "rotate-45 text-[var(--pg-suite-title)]" : "text-pg-muted"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <div
                    id={`feature-panel-${index}`}
                    role="region"
                    aria-labelledby={`feature-trigger-${index}`}
                    aria-hidden={!open}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid gap-4 pr-2 pt-2 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] sm:items-start sm:gap-4">
                        <p className="m-0 max-w-[430px] text-sm leading-relaxed text-[var(--copper-text)] sm:pt-1 sm:text-base">
                          {feature.body}
                        </p>
                        <div className="min-w-0">
                          <FeatureArtwork kind={feature.art} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <Security />
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-4 sm:py-4 lg:py-4">
      <div className={SECTION}>
        <div>
          <p className={EYEBROW}>How it works</p>
          <h2 className={`${H2_BLUE} xl:whitespace-nowrap`}>
            From setup to your first approved run.
          </h2>
          <p className="mt-4 max-w-[560px] text-base leading-relaxed text-[var(--copper-text)] sm:text-[17px]">
            Connect a model, build a workflow and watch every run.
          </p>
        </div>

        <ol className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const tone = STEP_TONES[index % STEP_TONES.length];
            return (
              <li key={step.n} className="min-w-0">
                <span className={`font-mono text-[11px] font-semibold tracking-[0.18em] ${tone}`}>
                  {step.n}
                </span>
                <h3 className={`mt-2.5 text-base font-semibold leading-snug tracking-tight ${tone}`}>
                  {step.title}
                </h3>
                <p className="m-0 mt-2 text-sm leading-relaxed text-[var(--pg-hero-p)]">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Security() {
  return (
    <div id="security" className="min-w-0 max-w-[760px] scroll-mt-20 xl:max-w-none">
      <p className={EYEBROW}>Security &amp; governance</p>
      <h2 className={H2_GREEN}>Permissions, approvals and audit built in.</h2>
      <p className={LEAD}>
        Control what agents can do, when a human must approve and what gets recorded.
      </p>

      <ul className="m-0 mt-4 grid list-none gap-4 p-0">
        {SECURITY_POINTS.map(point => (
          <li key={point.title} className="flex gap-3">
            <CheckCircle2 size={15} className="mt-1 shrink-0 text-[var(--pg-hero-h1)]" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-semibold leading-snug text-pg-ink sm:text-[15px]">
                {point.title}
              </h3>
              <p className="m-0 mt-0.5 text-sm leading-relaxed text-[var(--pg-hero-p)]">
                {point.body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FinalCta() {
  return (
    <section className={`${SECTION} py-4 text-center sm:py-4 lg:py-4`}>
      <p className={EYEBROW}>Sign in</p>
      <h2 className="mx-auto mt-2.5 max-w-2xl text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--pg-hero-h1)] sm:text-[2.5rem]">
        Bring your agents under control.
      </h2>

      <div className="mt-4 flex justify-center">
        <Link href="/login" className={PRIMARY_BTN}>
          Sign in
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-pg-muted">
        Open source · MIT licensed · Self-hosted
      </p>
    </section>
  );
}

function WelcomeFooter() {
  const year = new Date().getFullYear();
  const linkCls =
    "text-sm text-pg-muted no-underline transition-colors duration-150 hover:text-pg-ink";

  return (
    <footer>
      <div
        className={`${SECTION} flex flex-col gap-4 py-4 lg:flex-row lg:items-start lg:justify-between`}
      >
        <div className="max-w-sm">
          <WelcomeBrand />
          <p className="m-0 mt-3 max-w-[280px] text-sm leading-relaxed text-[var(--pg-hero-p)]">
            An open-source control plane for AI agents, skills, teams, workflows,
            permissions and audit.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
          <div>
            <p className="m-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--pg-more-label)]">
              Explore
            </p>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {WELCOME_NAV_LINKS.map(link => (
                <li key={link.href}>
                  <a href={link.href} className={linkCls}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="m-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--pg-more-label)]">
              Account
            </p>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              <li>
                <Link href="/login" className={linkCls}>
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="m-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--pg-more-label)]">
              Project
            </p>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {FOOTER_PROJECT_LINKS.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={linkCls}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={`${SECTION} pb-4`}>
        <div className="flex flex-col gap-1.5 text-xs text-pg-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} moorctrl · Open-source control plane for AI agents</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em]">MIT License</span>
        </div>
      </div>
    </footer>
  );
}

export function WelcomePage() {
  return (
    <div className="pg-page min-h-screen overflow-x-hidden bg-pg-bg font-pg text-pg-ink [background-image:var(--pg-page-bg)]">
      <WelcomeHeader />
      <main>
        <Hero />
        <TrustStrip />
        <Features />
        <HowItWorks />
        <CommandCentreSection />
        <FinalCta />
      </main>
      <WelcomeFooter />
    </div>
  );
}
