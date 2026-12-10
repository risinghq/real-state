"use client";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";

import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  isRole,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  ROLES,
} from "@/lib/roles";

import {
  banStaffAction,
  createStaffAction,
  resetStaffPasswordAction,
  revokeStaffSessionsAction,
  setStaffRoleAction,
  unbanStaffAction,
  type ActionResult,
} from "./actions";

export type StaffRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
  mustChangePassword: boolean;
};

const inputClass =
  "text-dark focus:border-primary w-full rounded-2xl border border-solid border-black/10 bg-transparent px-4 py-2 text-base outline-none dark:border-white/20 dark:text-white";
const buttonClass =
  "border-primary text-primary hover:bg-primary cursor-pointer rounded-full border px-4 py-1 text-sm transition-colors duration-300 hover:text-white disabled:opacity-60";

export default function StaffManager({
  staff,
  currentUserId,
  t,
  errors,
  roles,
}: {
  staff: StaffRow[];
  currentUserId: string;
  t: Dictionary["staff"];
  errors: Dictionary["errors"];
  roles: Dictionary["roles"];
}) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "agent",
  });

  const perform = (
    action: () => Promise<ActionResult>,
    success: string,
    onDone?: () => void,
  ) => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(success);
        onDone?.();
      } else {
        toast.error(
          fill(errors[result.error], {
            min: MIN_PASSWORD_LENGTH,
            max: MAX_PASSWORD_LENGTH,
          }),
        );
      }
    });
  };

  const resetPassword = (user: StaffRow) => {
    const password = window.prompt(
      fill(t.resetPrompt, { email: user.email, length: MIN_PASSWORD_LENGTH }),
    );
    if (!password) return;
    perform(
      () => resetStaffPasswordAction({ userId: user.id, password }),
      t.resetDone,
    );
  };

  const ban = (user: StaffRow) => {
    const reason = window.prompt(fill(t.banPrompt, { email: user.email }));
    if (reason === null) return;
    perform(() => banStaffAction({ userId: user.id, reason }), t.bannedDone);
  };

  const roleOptions = ROLES.map((role) => (
    <option key={role} value={role}>
      {roles[role]}
    </option>
  ));
  const passwordHint = fill(t.temporaryPasswordHint, {
    length: MIN_PASSWORD_LENGTH,
  });

  return (
    <div className="flex flex-col gap-12">
      <form
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={(e) => {
          e.preventDefault();
          perform(
            () => createStaffAction(form),
            t.added,
            () => setForm({ name: "", email: "", password: "", role: "agent" }),
          );
        }}
      >
        <input
          className={inputClass}
          placeholder={t.name}
          aria-label={t.name}
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          className={inputClass}
          type="email"
          placeholder={t.email}
          aria-label={t.email}
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          className={inputClass}
          type="text"
          autoComplete="off"
          placeholder={passwordHint}
          aria-label={t.temporaryPassword}
          required
          minLength={MIN_PASSWORD_LENGTH}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <select
          className={inputClass}
          aria-label={t.role}
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          {roleOptions}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="border-primary bg-primary hover:text-primary cursor-pointer rounded-full border px-6 py-2 text-base text-white transition-colors duration-300 hover:bg-transparent disabled:opacity-60"
        >
          {t.add}
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="text-dark w-full text-left text-base dark:text-white">
          <thead>
            <tr className="border-b border-black/10 dark:border-white/20">
              <th className="py-3 pr-4">{t.name}</th>
              <th className="py-3 pr-4">{t.email}</th>
              <th className="py-3 pr-4">{t.role}</th>
              <th className="py-3 pr-4">{t.status}</th>
              <th className="py-3">{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <tr
                  key={user.id}
                  className="border-b border-black/10 dark:border-white/20"
                >
                  <td className="py-3 pr-4">{user.name}</td>
                  <td className="py-3 pr-4">{user.email}</td>
                  <td className="py-3 pr-4">
                    <select
                      className={inputClass}
                      aria-label={fill(t.roleFor, { email: user.email })}
                      value={isRole(user.role) ? user.role : ""}
                      disabled={pending || isSelf}
                      onChange={(e) =>
                        perform(
                          () =>
                            setStaffRoleAction({
                              userId: user.id,
                              role: e.target.value,
                            }),
                          t.roleUpdated,
                        )
                      }
                    >
                      {roleOptions}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    {user.banned ? t.banned : t.active}
                    {user.mustChangePassword && ` · ${t.mustChange}`}
                  </td>
                  <td className="flex flex-wrap gap-2 py-3">
                    {isSelf ? (
                      <span className="text-dark/60 dark:text-white/60">
                        {t.you}
                      </span>
                    ) : (
                      <>
                        {user.banned ? (
                          <button
                            type="button"
                            className={buttonClass}
                            disabled={pending}
                            onClick={() =>
                              perform(
                                () => unbanStaffAction({ userId: user.id }),
                                t.unbanned,
                              )
                            }
                          >
                            {t.unban}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className={buttonClass}
                            disabled={pending}
                            onClick={() => ban(user)}
                          >
                            {t.ban}
                          </button>
                        )}
                        <button
                          type="button"
                          className={buttonClass}
                          disabled={pending}
                          onClick={() =>
                            perform(
                              () =>
                                revokeStaffSessionsAction({ userId: user.id }),
                              t.revoked,
                            )
                          }
                        >
                          {t.revoke}
                        </button>
                        <button
                          type="button"
                          className={buttonClass}
                          disabled={pending}
                          onClick={() => resetPassword(user)}
                        >
                          {t.reset}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
