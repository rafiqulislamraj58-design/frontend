import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../../lib/api";
import { loc } from "../../lib/format";
import { applyServerErrors } from "../../lib/forms";
import { useToast } from "../../context/Toast";
import { Boundary, Empty, Field, Img, Modal, RowSkeletons, Spinner, useTitle } from "../../components/ui";

function CatForm({ cat, onClose }) {
  const { t } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const fileRef = useRef(null);
  const [up, setUp] = useState(false);
  const req = t("v.required", "Required");
  const schema = z.object({
    nameBn: z.string().trim().min(1, req), nameEn: z.string().trim().min(1, req),
    slug: z.string().trim().toLowerCase().regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, t("v.slug", "Only a-z, 0-9 and hyphens")),
    image: z.string(), description: z.string().max(1000), isActive: z.boolean(),
  });
  const { register, handleSubmit, setValue, watch, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nameBn: cat?.name?.bn || "", nameEn: cat?.name?.en || "", slug: cat?.slug || "", image: cat?.image || "", description: cat?.description || "", isActive: cat ? cat.isActive !== false : true },
  });
  const image = watch("image");
  const save = useMutation({
    mutationFn: async (v) => {
      const body = { name: { bn: v.nameBn, en: v.nameEn }, image: v.image, description: v.description, isActive: v.isActive };
      if (v.slug) body.slug = v.slug;
      return unwrap(cat ? await api.patch(`/categories/${cat._id}`, body) : await api.post("/categories", body));
    },
    onSuccess: () => { ["adminCategories", "categories"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(t("common.saved", "Saved")); onClose(); },
    onError: (e) => { if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t)); },
  });
  const upload = async (f) => {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return toast.error(t("pf.imgtype", "Only JPG, PNG or WEBP images"));
    if (f.size > 5 * 1024 * 1024) return toast.error(t("pf.imgsize", "Each image must be 5MB or smaller"));
    const fd = new FormData(); fd.append("images", f); setUp(true);
    try { setValue("image", unwrap(await api.post("/uploads/images", fd)).images[0]); }
    catch (e) { toast.error(statusOf(e) === 503 ? t("pf.noimagekit", "Image upload is not configured") : errorMessage(e, t)); }
    finally { setUp(false); if (fileRef.current) fileRef.current.value = ""; }
  };
  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-3" noValidate>
      <Field label={`${t("pf.nbn", "Name (Bangla)")} *`} error={errors.nameBn?.message}><input className="input" {...register("nameBn")} /></Field>
      <Field label={`${t("pf.nen", "Name (English)")} *`} error={errors.nameEn?.message}><input className="input" {...register("nameEn")} /></Field>
      <Field label={t("pf.slug", "Slug (optional)")} error={errors.slug?.message}><input className="input" {...register("slug")} /></Field>
      <Field label={t("cat.desc", "Description")}><textarea className="input" rows={2} {...register("description")} /></Field>
      <div>
        <span className="label">{t("cat.image", "Image")}</span>
        <div className="flex items-center gap-3">
          {image ? <img src={image} alt="" className="h-16 w-16 rounded-lg border object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-lg bg-slate-100 text-2xl">🗂️</div>}
          <button type="button" className="btn-outline btn-sm" disabled={up} onClick={() => fileRef.current?.click()}>{up && <Spinner className="h-4 w-4" />}{t("cat.upload", "Upload")}</button>
          {image && <button type="button" className="text-sm text-red-600" onClick={() => setValue("image", "")}>{t("pf.remove", "Remove")}</button>}
        </div>
        <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files[0])} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-700" {...register("isActive")} />{t("pr.active", "Active")}</label>
      <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-outline" onClick={onClose}>{t("common.cancel", "Cancel")}</button><button className="btn-primary" disabled={save.isPending}>{save.isPending && <Spinner className="h-4 w-4" />}{t("common.save", "Save")}</button></div>
    </form>
  );
}

export default function AdminCategories() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useTitle(t("ad.cats", "Categories"));
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["adminCategories"], queryFn: async () => unwrap(await api.get("/admin/categories")) });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [conflict, setConflict] = useState(false);
  const refresh = () => ["adminCategories", "categories"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const remove = useMutation({
    mutationFn: async ({ id, permanent }) => api.delete(`/categories/${id}`, { params: permanent ? { permanent: true } : undefined }),
    onSuccess: () => { toast.success(t("pr.deleted", "Done")); setDel(null); refresh(); },
    onError: (e) => { toast.error(errorMessage(e, t)); if (statusOf(e) === 409) setConflict(true); else setDel(null); },
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-xl font-bold">{t("ad.cats", "Categories")}</h1><button className="btn-primary" onClick={() => setEdit("new")}>+ {t("cat.add", "Add category")}</button></div>
      <Boundary q={q} skeleton={<RowSkeletons />} isEmpty={(d) => !d.length} empty={<Empty title={t("cat.none", "No categories yet")} />}>
        {(list) => (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr>{["", t("pr.name", "Name"), "Slug", t("cat.products", "Products"), t("pr.active", "Active"), ""].map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}</tr></thead>
              <tbody className="divide-y">
                {list.map((c) => (
                  <tr key={c._id}>
                    <td className="px-3 py-2"><Img src={c.image} alt="" className="h-10 w-10 rounded-lg" /></td>
                    <td className="px-3 py-2 font-semibold">{loc(c.name, lang)}</td>
                    <td className="px-3 py-2 text-slate-500">{c.slug}</td>
                    <td className="px-3 py-2">{c.productCount}</td>
                    <td className="px-3 py-2">{c.isActive ? "✓" : "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2"><button className="mr-3 font-medium text-brand-700 hover:underline" onClick={() => setEdit(c)}>{t("common.edit", "Edit")}</button><button className="font-medium text-red-600 hover:underline" onClick={() => { setConflict(false); setDel(c); }}>{t("common.delete", "Delete")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Boundary>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?._id ? t("cat.edit", "Edit category") : t("cat.add", "Add category")}>
        {edit && <CatForm key={edit._id || "new"} cat={edit._id ? edit : null} onClose={() => setEdit(null)} />}
      </Modal>
      <Modal open={!!del} onClose={() => setDel(null)} title={del ? loc(del.name, lang) : ""}
        footer={<><button className="btn-outline" onClick={() => setDel(null)}>{t("common.cancel", "Cancel")}</button>
          <button className="btn-danger" disabled={remove.isPending} onClick={() => remove.mutate({ id: del._id, permanent: true })}>{t("pr.perm", "Delete permanently")}</button>
          <button className="btn-primary" disabled={remove.isPending} onClick={() => remove.mutate({ id: del._id })}>{t("pr.deactivate", "Deactivate")}</button></>}>
        <p>{t("cat.delinfo", "Deactivate hides the category from the shop. Permanent deletion cannot be undone.")}</p>
        {conflict && <p className="mt-3 rounded-lg bg-yellow-50 p-2 text-yellow-800">{t("cat.conflict", "This category still has products. Move or remove them first.")}</p>}
      </Modal>
    </div>
  );
}
