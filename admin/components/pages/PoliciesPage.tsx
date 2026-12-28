"use client";

import { useState } from "react";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { SecurityPanel } from "@/components/control-plane/SecurityPanel";
import { Badge, Btn } from "@/components/control-plane/shared";
import { Plus, Users } from "lucide-react";

export function PoliciesPage() {
  const { overview } = useConsole();
  const canManageOperators = overview.operator.is_super_admin;
  const [operatorCount, setOperatorCount] = useState(0);
  const [createSignal, setCreateSignal] = useState(0);

  return (
    <div>
      <PageHeader
        title="Policies & Permissions"
        subtitle="Add or manage operator accounts"
        actions={
          canManageOperators ? (
            <div className="flex shrink-0 flex-row items-center gap-1.5 sm:flex-col sm:items-end">
              <Badge>
                <Users size={11} /> {operatorCount} operator
                {operatorCount === 1 ? "" : "s"}
              </Badge>
              <Btn variant="primary" onClick={() => setCreateSignal(n => n + 1)}>
                <Plus size={13} /> Add new operator
              </Btn>
            </div>
          ) : undefined
        }
      />
      <SecurityPanel
        overview={overview}
        onOperatorCountChange={setOperatorCount}
        openCreateSignal={createSignal}
      />
    </div>
  );
}
