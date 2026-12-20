import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, fieldErrors, statusOf, unwrap } from "../../lib/api";
import { loc } from "../../lib/format";
import { applyServerErrors } from "../../lib/forms";
import { useToast } from "../../context/Toast";
import { Boundary, Confirm, Field, RowSkeletons, Spinner, Toggle, useTitle } from "../../components/ui";

const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const blankVariant = { label: "", unit: "g", quantity: 1, price: 0, discountPrice: null, stock: 0, sku: "", isActive: true };

function Images({ images, setImages }) {
  const { t } = useTranslation();
  const toast = useToast();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const upload = async (files) => {
    const list = [...files];
    if (!list.length) return;
    if (images.length + list.length > 8) return toast.error(t("pf.max8", "Maximum 8 images"));
    for (const f of list) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return toast.error(t("pf.imgtype", "Only JPG, PNG or WEBP images"));
      if (f.size > 5 * 1024 * 1024) return toast.error(t("pf.imgsize", "Each image must be 5MB or smaller"));
    }
    const fd = new FormData();
    list.forEach((f) => fd.append("images", f));
    setBusy(true);
    try { const d = unwrap(await api.post("/uploads/images", fd)); setImages([...images, ...d.images]); }
    catch (e) { toast.error(statusOf(e) === 503 ? t("pf.noimagekit", "Image upload is not configured") : errorMessage(e, t)); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };
  const move = (i, d) => { const a = [...images]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setImages(a); };
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={src + i} className="w-28 space-y-1">
            <div className="relative"><img src={src} alt="" className="h-28 w-28 rounded-lg border object-cover" />{i === 0 && <span className="absolute left-1 top-1 rounded bg-brand-700 px-1.5 text-[10px] font-bold text-white">{t("pf.main", "Main")}</span>}</div>
            <div className="flex justify-between text-sm">
              <button type="button" aria-label="left" className="px-1.5 hover:bg-slate-100" onClick={() => move(i, -1)} disabled={i === 0}>←</button>
              <button type="button" aria-label="remove" className="px-1.5 text-red-600 hover:bg-red-50" onClick={() => setImages(images.filter((_, k) => k !== i))}>✕</button>
              <button type="button" aria-label="right" className="px-1.5 hover:bg-slate-100" onClick={() => move(i, 1)} disabled={i === images.length - 1}>→</button>
            </div>
          </div>
        ))}
        {images.length < 8 && (
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="grid h-28 w-28 place-items-center rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500 hover:bg-slate-50">
            {busy ? <Spinner /> : <span>＋ {t("pf.addimg", "Add images")}</span>}
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
      <p className="mt-1 text-xs text-slate-500">{t("pf.imghint", "Up to 8 images · JPG/PNG/WEBP · 5MB each. The first image is the main image.")}</p>
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const editing = !!id;
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useTitle(editing ? t("pf.edit", "Edit product") : t("pf.new", "New product"));
  const nav = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const cats = useQuery({ queryKey: ["adminCategories"], queryFn: async () => unwrap(await api.get("/admin/categories")) });
  const prod = useQuery({ queryKey: ["adminProduct", id], enabled: editing, queryFn: async () => unwrap(await api.get(`/admin/products/${id}`)), staleTime: 0, gcTime: 0 });

  const req = t("v.required", "Required");
  const schema = z.object({
    nameBn: z.string().trim().min(1, req).max(200), nameEn: z.string().trim().min(1, req).max(200),
    slug: z.string().trim().toLowerCase().regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, t("v.slug", "Only a-z, 0-9 and hyphens")),
    descBn: z.string().max(5000), descEn: z.string().max(5000),
    category: z.string().min(1, req),
    isFeatured: z.boolean(), isActive: z.boolean(),
    variants: z.array(z.object({
      _id: z.string().optional(),
      label: z.string().trim().min(1, req).max(50),
      unit: z.enum(["g", "kg", "ml", "L"]),
      quantity: z.number({ invalid_type_error: req }).positive(t("v.pos", "Must be greater than 0")),
      price: z.number({ invalid_type_error: req }).min(0),
      discountPrice: z.number().min(0).nullable(),
      stock: z.number({ invalid_type_error: req }).int(t("v.int", "Whole number")).min(0),
      sku: z.string().trim().max(50),
      isActive: z.boolean(),
    }).refine((v) => v.discountPrice == null || v.discountPrice < v.price, { message: t("v.disc", "Must be lower than price"), path: ["discountPrice"] })).min(1).max(20),
  });

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nameBn: "", nameEn: "", slug: "", descBn: "", descEn: "", category: "", isFeatured: false, isActive: true, variants: [blankVariant] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  const [images, setImages] = useState([]);
  const [flags, setFlags] = useState({ isFeatured: false, isActive: true });
  const [dropV, setDropV] = useState(null);

  useEffect(() => {
    const p = prod.data;
    if (!p) return;
    reset({
      nameBn: p.name?.bn || "", nameEn: p.name?.en || "", slug: p.slug || "", descBn: p.description?.bn || "", descEn: p.description?.en || "",
      category: p.category?._id || p.category || "", isFeatured: !!p.isFeatured, isActive: p.isActive !== false,
      variants: p.variants.map((v) => ({ _id: v._id, label: v.label, unit: v.unit, quantity: v.quantity, price: v.price, discountPrice: v.discountPrice ?? null, stock: v.stock, sku: v.sku || "", isActive: v.isActive !== false })),
    });
    setImages(p.images || []); setFlags({ isFeatured: !!p.isFeatured, isActive: p.isActive !== false });
  }, [prod.data, reset]);

  const save = useMutation({
    mutationFn: async (v) => {
      const body = {
        name: { bn: v.nameBn, en: v.nameEn }, description: { bn: v.descBn, en: v.descEn }, category: v.category, images,
        isFeatured: flags.isFeatured, isActive: flags.isActive,
        variants: v.variants.map((x) => ({ ...x, discountPrice: x.discountPrice ?? null })), // keeps _id so variant ids stay stable
      };
      if (v.slug) body.slug = v.slug;
      return unwrap(editing ? await api.patch(`/products/${id}`, body) : await api.post("/products", body));
    },
    onSuccess: () => { toast.success(t("common.saved", "Saved")); ["adminProducts", "adminProduct", "products", "product"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); nav("/admin/products"); },
    onError: (e) => {
      const fe = fieldErrors(e);
      const first = Object.entries(fe).find(([, m]) => m?.length);
      if (first) toast.error(`${first[0]}: ${first[1][0]}`);
      else if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t));
    },
  });

  const body = (
    <form onSubmit={handleSubmit((v) => save.mutate(v), () => toast.error(t("pf.fix", "Please fix the highlighted fields")))} className="space-y-5" noValidate>
      <section className="card grid gap-3 p-4 sm:grid-cols-2">
        <Field label={`${t("pf.nbn", "Name (Bangla)")} *`} error={errors.nameBn?.message}><input className="input" {...register("nameBn")} /></Field>
        <Field label={`${t("pf.nen", "Name (English)")} *`} error={errors.nameEn?.message}><input className="input" {...register("nameEn")} /></Field>
        <Field label={t("pf.slug", "Slug (optional)")} error={errors.slug?.message} hint={t("pf.sluginfo", "Leave empty to generate automatically")}><input className="input" {...register("slug")} /></Field>
        <Field label={`${t("p.cat", "Category")} *`} error={errors.category?.message}>
          <select className="input" {...register("category")}>
            <option value="">{t("common.select", "Select")}</option>
            {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{loc(c.name, lang)}{c.isActive === false ? ` (${t("pr.inactive", "Inactive")})` : ""}</option>)}
          </select>
        </Field>
        <Field label={t("pf.dbn", "Description (Bangla)")}><textarea className="input" rows={3} {...register("descBn")} /></Field>
        <Field label={t("pf.den", "Description (English)")}><textarea className="input" rows={3} {...register("descEn")} /></Field>
        <div className="flex items-center gap-3"><Toggle checked={flags.isFeatured} onChange={(v) => setFlags((f) => ({ ...f, isFeatured: v }))} label="featured" /><span className="text-sm">{t("pf.featured", "Featured")}</span></div>
        <div className="flex items-center gap-3"><Toggle checked={flags.isActive} onChange={(v) => setFlags((f) => ({ ...f, isActive: v }))} label="active" /><span className="text-sm">{t("pr.active", "Active")}</span></div>
      </section>

      <section className="card p-4"><h2 className="mb-3 font-bold">{t("pf.images", "Images")}</h2><Images images={images} setImages={setImages} /></section>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{t("pr.variants", "Variants")} ({fields.length}/20)</h2>
          <button type="button" className="btn-outline btn-sm" disabled={fields.length >= 20} onClick={() => append(blankVariant)}>+ {t("pf.addv", "Add variant")}</button></div>
        <div className="space-y-3">
          {fields.map((f, i) => {
            const e = errors.variants?.[i] || {};
            return (
              <div key={f.id} className="rounded-lg border border-slate-200 p-3">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Field label={t("pf.label", "Label")} error={e.label?.message}><input className="input" placeholder="500g" {...register(`variants.${i}.label`)} /></Field>
                  <Field label={t("pf.unit", "Unit")}><select className="input" {...register(`variants.${i}.unit`)}>{["g", "kg", "ml", "L"].map((u) => <option key={u}>{u}</option>)}</select></Field>
                  <Field label={t("pf.qty", "Quantity")} error={e.quantity?.message}><input className="input" type="number" step="any" {...register(`variants.${i}.quantity`, { valueAsNumber: true })} /></Field>
                  <Field label={t("pf.sku", "SKU")} error={e.sku?.message}><input className="input" {...register(`variants.${i}.sku`)} /></Field>
                  <Field label={t("pf.price", "Price (৳)")} error={e.price?.message}><input className="input" type="number" step="any" {...register(`variants.${i}.price`, { valueAsNumber: true })} /></Field>
                  <Field label={t("pf.disc", "Discount price (৳)")} error={e.discountPrice?.message}><input className="input" type="number" step="any" {...register(`variants.${i}.discountPrice`, { setValueAs: num })} /></Field>
                  <Field label={t("pr.stock", "Stock")} error={e.stock?.message}><input className="input" type="number" {...register(`variants.${i}.stock`, { valueAsNumber: true })} /></Field>
                  <div className="flex items-end justify-between gap-2 pb-1.5">
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-700" {...register(`variants.${i}.isActive`)} />{t("pr.active", "Active")}</label>
                    <button type="button" className="text-sm font-medium text-red-600 hover:underline" disabled={fields.length <= 1} onClick={() => (f._id ? setDropV(i) : remove(i))}>{t("common.delete", "Delete")}</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {errors.variants?.message && <p className="err">{errors.variants.message}</p>}
      </section>

      <div className="flex justify-end gap-2"><Link to="/admin/products" className="btn-outline">{t("common.cancel", "Cancel")}</Link><button className="btn-primary" disabled={save.isPending}>{save.isPending && <Spinner className="h-4 w-4" />}{t("common.save", "Save")}</button></div>
      <Confirm open={dropV !== null} onClose={() => setDropV(null)} onConfirm={() => { remove(dropV); setDropV(null); }} title={t("pf.dropv", "Delete this variant?")}
        message={t("pf.dropvinfo", "If this variant already has orders, deleting it can fail or break order history. Deactivating it (untick Active) is safer.")} confirmLabel={t("common.delete", "Delete")} />
    </form>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-xl font-bold">{editing ? t("pf.edit", "Edit product") : t("pf.new", "New product")}</h1>
      {editing ? <Boundary q={prod} skeleton={<RowSkeletons n={5} />}>{() => body}</Boundary> : body}
    </div>
  );
}
