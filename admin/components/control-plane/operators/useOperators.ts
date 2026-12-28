"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { adminAPI, type ControlPlaneOverview, type User } from "@/lib/api";
import { extractErr } from "@/components/ui";

type Args = {
  overview: ControlPlaneOverview;
  onCountChange?: (count: number) => void;
  openCreateSignal?: number;
};

export function useOperators({ overview, onCountChange, openCreateSignal }: Args) {
  const tabs = overview.catalog.console_tabs;
  const selfID = overview.operator.user_id;

  const [operators, setOperators] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [permissions, setPermissions] = useState<string[]>(["agent:/operations"]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await adminAPI.listOperators();
      setOperators(r.data.operators || []);
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    onCountChange?.(operators.length);
  }, [operators.length, onCountChange]);

  const tabByKey = useMemo(() => new Map(tabs.map(t => [t.key, t])), [tabs]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setEmail("");
    setFirstName("");
    setLastName("");
    setPassword("");
    setIsSuperAdmin(false);
    setIsActive(true);
    setPermissions(["agent:/operations"]);
    setFormError("");
    setFormOpen(true);
    setNotice("");
  }, []);

  const lastOpenSignal = useRef(openCreateSignal ?? 0);
  useEffect(() => {
    const signal = openCreateSignal ?? 0;
    if (signal === lastOpenSignal.current) return;
    lastOpenSignal.current = signal;
    openCreate();
  }, [openCreateSignal, openCreate]);

  const openEdit = (op: User) => {
    setEditing(op);
    setEmail(op.email);
    setFirstName(op.first_name);
    setLastName(op.last_name);
    setPassword("");
    setIsSuperAdmin(op.is_super_admin);
    setIsActive(op.is_active);
    setPermissions(
      op.is_super_admin ? tabs.map(t => t.key) : [...op.console_permissions]
    );
    setFormError("");
    setFormOpen(true);
    setNotice("");
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setFormError("");
  };

  const togglePermission = (key: string) => {
    setPermissions(cur =>
      cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]
    );
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      if (editing) {
        const payload: Record<string, unknown> = {
          first_name: firstName,
          last_name: lastName,
          is_active: isActive
        };
        if (!editing.is_super_admin) payload.console_permissions = permissions;
        if (password.trim()) payload.password = password;
        await adminAPI.updateOperator(editing.id, payload);
        setNotice(`Operator ${editing.email} updated.`);
      } else {
        if (!email.trim()) throw new Error("Email is required.");
        if (password.length < 8)
          throw new Error("Password must be at least 8 characters.");
        await adminAPI.createOperator({
          email: email.trim(),
          first_name: firstName,
          last_name: lastName,
          password,
          is_super_admin: isSuperAdmin,
          console_permissions: isSuperAdmin ? [] : permissions
        });
        setNotice(`Operator ${email.trim()} created.`);
      }
      await load();
      closeForm();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const toggleActive = async (op: User) => {
    if (op.id === selfID) {
      setError("You cannot deactivate your own account.");
      return;
    }
    setBusy(`${op.id}:active`);
    setError("");
    setNotice("");
    try {
      await adminAPI.updateOperator(op.id, { is_active: !op.is_active });
      setNotice(
        `Operator ${op.email} is now ${op.is_active ? "inactive" : "active"}.`
      );
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const remove = async (op: User) => {
    if (op.id === selfID) {
      setError("You cannot delete your own account.");
      return;
    }
    if (!window.confirm(`Delete operator ${op.email}? This cannot be undone.`))
      return;
    setBusy(`${op.id}:delete`);
    setError("");
    setNotice("");
    try {
      await adminAPI.deleteOperator(op.id);
      setNotice(`Operator ${op.email} deleted.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return {
    tabs, selfID, tabByKey, operators, loading, error, notice, formOpen, editing, busy,
    formError, email, setEmail, firstName, setFirstName, lastName, setLastName, password,
    setPassword, isSuperAdmin, setIsSuperAdmin, isActive, setIsActive, permissions,
    openCreate, openEdit, closeForm, togglePermission, submit, toggleActive, remove
  };
}

export type OperatorsController = ReturnType<typeof useOperators>;
