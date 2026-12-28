import type { PlaybookSetupStatus } from "@/lib/api";
import { adminAPI } from "@/lib/api/admin";

export const CUSTOM_WORKFLOW_FROM_PARAM = "from";
export const CUSTOM_WORKFLOW_FROM_VALUE = "onboarding";

export function operationsTabHref(
  tab: string,
  opts?: { section?: string; returnToOnboarding?: boolean }
): string {
  const params = new URLSearchParams({ tab });
  if (opts?.section) params.set("section", opts.section);
  if (opts?.returnToOnboarding) {
    params.set(CUSTOM_WORKFLOW_FROM_PARAM, CUSTOM_WORKFLOW_FROM_VALUE);
  }
  return `/operations?${params.toString()}`;
}

// Opening Workflows & Sequences from this Get started link carries a return
// marker so publishing returns to Get started only for this visit.
export const CUSTOM_WORKFLOW_HREF = operationsTabHref("workflows", {
  section: "sequence",
  returnToOnboarding: true,
});

export function hasOnboardingWorkflowReturn(
  params: { get(name: string): string | null } | null | undefined
): boolean {
  return params?.get(CUSTOM_WORKFLOW_FROM_PARAM) === CUSTOM_WORKFLOW_FROM_VALUE;
}

// The 6 required Get started steps from the Onboarding wizard.
export function isGetStartedComplete(setup?: Partial<PlaybookSetupStatus> | null): boolean {
  if (!setup) return false;
  return (
    (setup.playbooks ?? 0) > 0 &&
    (setup.integrations ?? 0) > 0 &&
    (setup.providers ?? 0) > 0 &&
    (setup.channels ?? 0) > 0 &&
    (setup.team ?? 0) > 0 &&
    (setup.contacts ?? 0) > 0
  );
}

export function postAuthDestination(getStartedComplete?: boolean | null): "/" | "/onboarding" {
  return getStartedComplete === false ? "/onboarding" : "/";
}
// Get started completion for post-login routing. All seven wizard steps must
// be done before a sign-in opens the Command Centre:
//   1 workflow, 2 model provider, 3 messaging channel, 4 team profile,
//   5 contacts, 6 recorded agent run, 7 named organization created.
// The personal workspace created at sign-in has a seeded workflow, but step 7
// only counts once the account has a second organization from Create organization.
export async function checkGetStartedComplete(orgCount: number): Promise<boolean> {
  try {
    const [overviewRes, providersRes, channelsRes, teamRes, contactsRes, opsRes] = await Promise.allSettled([
      adminAPI.getAgentControlPlane(),
      adminAPI.listProviders(),
      adminAPI.listChannels(),
      adminAPI.getTeam(),
      adminAPI.listContacts("", 500),
      adminAPI.getAgentOperations(24 * 30),
    ]);
    const workflowDone =
      overviewRes.status === "fulfilled" && (overviewRes.value.data.workflows?.length ?? 0) > 0;
    const modelDone =
      providersRes.status === "fulfilled" && (providersRes.value.data.providers?.length ?? 0) > 0;
    const channelDone =
      channelsRes.status === "fulfilled" && (channelsRes.value.data.channels?.length ?? 0) > 0;
    const teamDone =
      teamRes.status === "fulfilled" && Boolean(teamRes.value.data.team?.done);
    const contactsDone =
      contactsRes.status === "fulfilled" && (contactsRes.value.data.contacts?.length ?? 0) > 0;
    const runDone =
      opsRes.status === "fulfilled" && (opsRes.value.data.traces?.total ?? 0) > 0;
    const orgCreated = orgCount > 1;
    return workflowDone && modelDone && channelDone && teamDone && contactsDone && runDone && orgCreated;
  } catch {
    return false;
  }
}
