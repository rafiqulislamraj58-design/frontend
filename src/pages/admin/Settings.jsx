import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, unwrap } from "../../lib/api";
import { applyServerErrors } from "../../lib/forms";
import { useToast } from "../../context/Toast";
import { Boundary, Field, RowSkeletons, Spinner, useTitle } from "../../components/ui";

export default function AdminSettings() {
  const { t } = useTranslation();
  useTitle(t("ad.settings", "Settings"));
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["adminSettings"], queryFn: async () => unwrap(await api.get("/admin/settings")), staleTime: 0 });
  const req = t("v.required", "Required");
  const schema = z.object({
    storeName: z.string().trim().min(1, req).max(100), contactPhone: z.string().trim().max(30),
    contactEmail: z.string().trim().refine((v) => !v || /^\S+@\S+\.\S+$/.test(v), t("v.email", "Enter a valid email")),
    storeAddress: z.string().trim().max(300),
    deliveryCharge: z.number({ invalid_type_error: req }).min(0), freeDeliveryThreshold: z.number({ invalid_type_error: req }).min(0),
    currency: z.string().trim().min(2).max(5),
    socialLinks: z.array(z.object({ name: z.string().trim(), url: z.string().trim() })),
  });
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { socialLinks: [] } });
  const { fields, append, remove } = useFieldArray({ control, name: "socialLinks" });
  useEffect(() => {
    const s = q.data; if (!s) return;
    const links = s.socialLinks instanceof Map ? [...s.socialLinks] : Object.entries(s.socialLinks || {});
    reset({ storeName: s.storeName || "", contactPhone: s.contactPhone || "", contactEmail: s.contactEmail || "", storeAddress: s.storeAddress || "", deliveryCharge: s.deliveryCharge ?? 0, freeDeliveryThreshold: s.freeDeliveryThreshold ?? 0, currency: s.currency || "BDT", socialLinks: links.map(([name, url]) => ({ name, url })) });
  }, [q.data, reset]);
  const save = useMutation({
    mutationFn: async (v) => unwrap(await api.patch("/admin/settings", { ...v, socialLinks: Object.fromEntries(v.socialLinks.filter((l) => l.name && l.url).map((l) => [l.name, l.url])) })),
    onSuccess: () => { toast.success(t("common.saved", "Saved")); ["adminSettings", "settings"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); },
    onError: (e) => { if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t)); },
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold">{t("ad.settings", "Settings")}</h1>
      <Boundary q={q} skeleton={<RowSkeletons n={5} />}>
        {() => (
          <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4" noValidate>
            <section className="card grid gap-3 p-4 sm:grid-cols-2">
              <Field label={t("st.name", "Store name")} error={errors.storeName?.message}><input className="input" {...register("storeName")} /></Field>
              <Field label={t("st.currency", "Currency")} error={errors.currency?.message}><input className="input" {...register("currency")} /></Field>
              <Field label={t("st.phone", "Contact phone")} error={errors.contactPhone?.message}><input className="input" {...register("contactPhone")} /></Field>
              <Field label={t("st.email", "Contact email")} error={errors.contactEmail?.message}><input className="input" {...register("contactEmail")} /></Field>
              <div className="sm:col-span-2"><Field label={t("st.addr", "Store address")} error={errors.storeAddress?.message}><textarea className="input" rows={2} {...register("storeAddress")} /></Field></div>
              <Field label={t("st.dc", "Delivery charge (৳)")} error={errors.deliveryCharge?.message}><input className="input" type="number" min="0" {...register("deliveryCharge", { valueAsNumber: true })} /></Field>
              <Field label={t("st.fd", "Free delivery above (৳)")} error={errors.freeDeliveryThreshold?.message} hint={t("st.fdhint", "0 = no free delivery")}><input className="input" type="number" min="0" {...register("freeDeliveryThreshold", { valueAsNumber: true })} /></Field>
            </section>
            <section className="card p-4">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{t("st.social", "Social links")}</h2><button type="button" className="btn-outline btn-sm" onClick={() => append({ name: "", url: "" })}>+ {t("st.addlink", "Add link")}</button></div>
              <div className="space-y-2">
                {fields.map((f, i) => (
                  <div key={f.id} className="flex gap-2">
                    <input className="input w-32" placeholder="facebook" aria-label="name" {...register(`socialLinks.${i}.name`)} />
                    <input className="input flex-1" placeholder="https://…" aria-label="url" {...register(`socialLinks.${i}.url`)} />
                    <button type="button" className="px-2 text-red-600" aria-label="remove" onClick={() => remove(i)}>✕</button>
                  </div>
                ))}
              </div>
            </section>
            <div className="flex justify-end"><button className="btn-primary" disabled={save.isPending}>{save.isPending && <Spinner className="h-4 w-4" />}{t("common.save", "Save")}</button></div>
          </form>
        )}
      </Boundary>
    </div>
  );
}
