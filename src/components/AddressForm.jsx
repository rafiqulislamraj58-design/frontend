import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { BD_PHONE } from "../lib/format";
import { divisions, districtsOf } from "../lib/bd";
import { applyServerErrors } from "../lib/forms";
import { Field, Spinner } from "./ui";

export default function AddressForm({ initial, onSubmit, onCancel, busy }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const schema = z.object({
    fullName: z.string().trim().min(2, t("v.min2", "At least 2 characters")),
    phone: z.string().trim().regex(BD_PHONE, t("v.phone", "Enter a valid mobile number (01XXXXXXXXX)")),
    division: z.string().min(1, t("v.required", "Required")),
    district: z.string().min(1, t("v.required", "Required")),
    upazila: z.string().trim().min(2, t("v.required", "Required")),
    area: z.string().trim().max(100).optional(),
    fullAddress: z.string().trim().min(5, t("v.addr", "At least 5 characters")).max(300),
    isDefault: z.boolean().optional(),
  });
  const { register, handleSubmit, watch, setValue, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", division: "", district: "", upazila: "", area: "", fullAddress: "", isDefault: false, ...initial },
  });
  const division = watch("division");
  const submit = async (v) => {
    try { await onSubmit({ ...v, area: v.area || "" }); } catch (e) { applyServerErrors(e, setError); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("ad.name", "Full name")} error={errors.fullName?.message}><input className="input" {...register("fullName")} /></Field>
        <Field label={t("ad.phone", "Mobile number")} error={errors.phone?.message}><input className="input" inputMode="tel" placeholder="01XXXXXXXXX" {...register("phone")} /></Field>
        <Field label={t("ad.div", "Division")} error={errors.division?.message}>
          <select className="input" {...register("division", { onChange: () => setValue("district", "") })}>
            <option value="">{t("common.select", "Select")}</option>
            {divisions().map((d) => <option key={d.en} value={d.en}>{d[lang]}</option>)}
          </select>
        </Field>
        <Field label={t("ad.dist", "District")} error={errors.district?.message}>
          <select className="input" disabled={!division} {...register("district")}>
            <option value="">{t("common.select", "Select")}</option>
            {districtsOf(division).map((d) => <option key={d.en} value={d.en}>{d[lang]}</option>)}
          </select>
        </Field>
        <Field label={t("ad.upa", "Upazila / Thana")} error={errors.upazila?.message}><input className="input" {...register("upazila")} /></Field>
        <Field label={`${t("ad.area", "Area")} (${t("common.optional", "optional")})`} error={errors.area?.message}><input className="input" {...register("area")} /></Field>
      </div>
      <Field label={t("ad.full", "Full address")} error={errors.fullAddress?.message}><textarea className="input" rows={2} placeholder={t("ad.fullph", "House, road, landmark…")} {...register("fullAddress")} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-700" {...register("isDefault")} />{t("ad.default", "Make this my default address")}</label>
      <div className="flex justify-end gap-2">
        {onCancel && <button type="button" className="btn-outline" onClick={onCancel}>{t("common.cancel", "Cancel")}</button>}
        <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}{t("common.save", "Save")}</button>
      </div>
    </form>
  );
}

export const AddressText = ({ a }) => (
  <div className="text-sm">
    <div className="font-semibold">{a.fullName} · {a.phone}</div>
    <div className="text-slate-600">{a.fullAddress}{a.area ? `, ${a.area}` : ""}, {a.upazila}, {a.district}, {a.division}</div>
  </div>
);
