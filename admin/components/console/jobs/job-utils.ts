import type { Job } from "@/lib/api";
import { fmtDuration } from "@/components/ui";

export function stateTone(status: string): string {
  switch (status) {
    case "succeeded":
    case "processed":
    case "healthy":
      return "var(--tone-green-strong)";
    case "running":
    case "processing":
      return "var(--tone-blue-bright)";
    case "queued":
    case "pending":
    case "failed":
      return "var(--tone-amber-strong)";
    case "dead":
    case "unhealthy":
      return "var(--tone-red-strong)";
    default:
      return "var(--text-muted)";
  }
}

export function jobDuration(job: Job): string {
  if (!job.started_at || !job.finished_at) return "n/a";
  const ms = new Date(job.finished_at).getTime() - new Date(job.started_at).getTime();
  return Number.isFinite(ms) && ms >= 0 ? fmtDuration(ms) : "n/a";
}
