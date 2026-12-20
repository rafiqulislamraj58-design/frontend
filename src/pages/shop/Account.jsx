import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, unwrap } from "../../lib/api";
import { applyServerErrors } from "../../lib/forms";
import { BD_PHONE } from "../../lib/format";
import { useAddresses } from "../../lib/hooks";
import { useAuth } from "../../context/Auth";
import { useToast } from "../../context/Toast";
import { Boundary, Confirm, Empty, Field, Modal, RowSkeletons, Spinner, useTitle } from "../../components/ui";
import AddressForm, { AddressText } from "../../components/AddressForm";

function Profile() {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const schema = z.object({ name: z.string().trim().min(2, t("v.min2", "At least 2 characters")), phone: z.string().trim().refine((v) => !v || BD_PHONE.test(v), t("v.phone", "Enter a valid mobile number (01XXXXXXXXX)")) });
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { name: user.name, phone: user.phone || "" } });
  const m = useMutation({ mutationFn: async (b) => unwrap(await api.patch("/auth/me", b)), onSuccess: (d) => { setUser(d.user); toast.success(t("common.saved", "Saved")); }, onError: (e) => { if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t)); } });
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-bold">{t("ac.profile", "Profile")}</h2>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="grid gap-3 sm:grid-cols-2" noValidate>
        <Field label={t("a.name", "Full name")} error={errors.name?.message}><input className="input" {...register("name")} /></Field>
        <Field label={t("a.phone", "Mobile")} error={errors.phone?.message}><input className="input" inputMode="tel" {...register("phone")} /></Field>
        <Field label={t("a.email", "Email")}><input className="input bg-slate-100" value={user.email} disabled readOnly /></Field>
        <div className="flex items-end"><button className="btn-primary" disabled={m.isPending}>{m.isPending && <Spinner className="h-4 w-4" />}{t("common.save", "Save")}</button></div>
      </form>
    </section>
  );
}

function Addresses() {
  const { t } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useAddresses();
  const [edit, setEdit] = useState(null); // null | "new" | address
  const [del, setDel] = useState(null);
  const done = () => { qc.invalidateQueries({ queryKey: ["addresses"] }); setEdit(null); setDel(null); toast.success(t("common.saved", "Saved")); };
  const onErr = (e) => toast.error(errorMessage(e, t));
  const save = useMutation({ mutationFn: async (b) => (edit?._id ? unwrap(await api.patch(`/addresses/${edit._id}`, b)) : unwrap(await api.post("/addresses", b))), onSuccess: done });
  const remove = useMutation({ mutationFn: async (id) => api.delete(`/addresses/${id}`), onSuccess: done, onError: onErr });
  const makeDefault = useMutation({ mutationFn: async (id) => api.patch(`/addresses/${id}`, { isDefault: true }), onSuccess: done, onError: onErr });
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{t("ac.addresses", "Address book")}</h2><button className="btn-outline btn-sm" onClick={() => setEdit("new")}>+ {t("ad.add", "Add new address")}</button></div>
      <Boundary q={q} skeleton={<RowSkeletons n={2} />} isEmpty={(d) => !d.length} empty={<Empty title={t("ac.noaddr", "No saved addresses")} />}>
        {(list) => (
          <div className="space-y-2">
            {list.map((a) => (
              <div key={a._id} className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-200 p-3">
                <div><AddressText a={a} />{a.isDefault && <span className="mt-1 inline-block rounded bg-brand-100 px-1.5 text-[11px] font-semibold text-brand-800">{t("ad.defaultTag", "Default")}</span>}</div>
                <div className="flex gap-2 text-sm">
                  {!a.isDefault && <button className="font-medium text-brand-700 hover:underline" onClick={() => makeDefault.mutate(a._id)}>{t("ad.setdef", "Set default")}</button>}
                  <button className="font-medium text-slate-700 hover:underline" onClick={() => setEdit(a)}>{t("common.edit", "Edit")}</button>
                  <button className="font-medium text-red-600 hover:underline" onClick={() => setDel(a)}>{t("common.delete", "Delete")}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Boundary>
      <Modal open={!!edit} onClose={() => setEdit(null)} wide title={edit?._id ? t("ad.edit", "Edit address") : t("ad.add", "Add new address")}>
        {edit && <AddressForm key={edit._id || "new"} initial={edit._id ? edit : undefined} busy={save.isPending} onCancel={() => setEdit(null)} onSubmit={(v) => save.mutateAsync(v).catch((e) => { toast.error(errorMessage(e, t)); throw e; })} />}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} busy={remove.isPending} onConfirm={() => remove.mutate(del._id)} title={t("ad.delete", "Delete address")} message={t("ad.deleteq", "Delete this address?")} confirmLabel={t("common.delete", "Delete")} />
    </section>
  );
}

function Password() {
  const { t } = useTranslation();
  const toast = useToast();
  const nav = useNavigate();
  const { clearSession } = useAuth();
  const schema = z.object({ currentPassword: z.string().min(1, t("v.required", "Required")), newPassword: z.string().min(8, t("v.pw8", "At least 8 characters")) });
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  const m = useMutation({
    mutationFn: async (b) => unwrap(await api.patch("/auth/change-password", b)),
    onSuccess: () => { toast.success(t("ac.pwdone", "Password changed. Please log in again.")); clearSession(); nav("/login", { replace: true }); },
    onError: (e) => { if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t)); },
  });
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-bold">{t("ac.password", "Change password")}</h2>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="grid gap-3 sm:grid-cols-2" noValidate>
        <Field label={t("ac.current", "Current password")} error={errors.currentPassword?.message}><input className="input" type="password" autoComplete="current-password" {...register("currentPassword")} /></Field>
        <Field label={t("ac.new", "New password")} error={errors.newPassword?.message}><input className="input" type="password" autoComplete="new-password" {...register("newPassword")} /></Field>
        <div><button className="btn-primary" disabled={m.isPending}>{m.isPending && <Spinner className="h-4 w-4" />}{t("ac.change", "Change password")}</button></div>
      </form>
    </section>
  );
}

export default function Account() {
  const { t } = useTranslation();
  useTitle(t("h.account", "My account"));
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-xl font-bold">{t("h.account", "My account")}</h1>
      <Profile /><Addresses /><Password />
    </div>
  );
}
