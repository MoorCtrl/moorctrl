"use client";

import type { ControlPlaneOverview } from "@/lib/api";
import { Empty } from "@/components/ui";
import { InlineNote } from "./shared";
import { ErrorLine, SuccessLine } from "./PanelChrome";
import { OperatorForm } from "./operators/OperatorForm";
import { OperatorTable } from "./operators/OperatorTable";
import { useOperators } from "./operators/useOperators";

type Props = {
  overview: ControlPlaneOverview;
  onCountChange?: (count: number) => void;
  openCreateSignal?: number;
};

export function OperatorsPanel({ overview, onCountChange, openCreateSignal }: Props) {
  const ctrl = useOperators({ overview, onCountChange, openCreateSignal });

  return (
    <section className="mb-2 border-b border-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-2.5 sm:py-2">
      {ctrl.notice && (
        <div className="mb-2">
          <SuccessLine>{ctrl.notice}</SuccessLine>
        </div>
      )}
      {ctrl.error && (
        <div className="mb-2">
          <ErrorLine>{ctrl.error}</ErrorLine>
        </div>
      )}
      {ctrl.loading && ctrl.operators.length === 0 && (
        <InlineNote>Loading operators…</InlineNote>
      )}

      {ctrl.formOpen && <OperatorForm ctrl={ctrl} />}

      {!ctrl.loading && ctrl.operators.length === 0 ? (
        <Empty>No operator accounts found.</Empty>
      ) : (
        <OperatorTable
          operators={ctrl.operators}
          selfID={ctrl.selfID}
          tabByKey={ctrl.tabByKey}
          busy={ctrl.busy}
          onEdit={ctrl.openEdit}
          onToggleActive={op => void ctrl.toggleActive(op)}
          onRemove={op => void ctrl.remove(op)}
        />
      )}
    </section>
  );
}
