import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../lib/api";
import { NEXT_ACTIONS, STATUS } from "../lib/format";
import { useToast } from "../context/Toast";
import { Confirm, Modal, Spinner } from "./ui";

// Approve / Reject / next-status / Delete with the confirmation modals the SRS asks for.
export default function OrderActions({ order, onChanged, onDeleted, size = "btn-sm", only }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // approve | reject | status:<s> | delete
  const [text, setText] = useState("");
  const close = () => { setModal(null); setText(""); };

  const refresh = () => { qc.invalidateQueries({ queryKey: ["adminOrders"] }); qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); qc.invalidateQueries({ queryKey: ["adminOrder", order._id] }); };
  const fail = (e) => { toast.error(errorMessage(e, t)); close(); if (statusOf(e) === 409) { refresh(); onChanged?.(); } };
  const ok = (msg) => (o) => { toast.success(msg); close(); refresh(); onChanged?.(o); };

  const approve = useMutation({ mutationFn: async () => unwrap(await api.patch(`/orders/${order._id}/approve`, { note: text.trim() })), onSuccess: ok(t("oa.approved", "Order approved")), onError: fail });
  const reject = useMutation({ mutationFn: async () => unwrap(await api.patch(`/orders/${order._id}/reject`, { reason: text.trim() })), onSuccess: ok(t("oa.rejected", "Order rejected")), onError: fail });
  const status = useMutation({ mutationFn: async (s) => unwrap(await api.patch(`/orders/${order._id}/status`, { orderStatus: s })), onSuccess: ok(t("oa.updated", "Status updated")), onError: fail });
  const del = useMutation({ mutationFn: async () => api.delete(`/orders/${order._id}`), onSuccess: () => { toast.success(t("oa.deleted", "Order deleted")); close(); refresh(); onDeleted?.(); }, onError: fail });

  const actions = NEXT_ACTIONS[order.orderStatus] || [];
  const show = (k) => !only || only.includes(k);
  const label = (s) => STATUS[s]?.[i18n.language];
  const modalStatus = modal?.startsWith("status:") ? modal.slice(7) : null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => {
          if (a === "approve") return show("approve") && <button key={a} className={`btn-primary ${size}`} onClick={() => setModal("approve")}>{t("oa.approve", "Approve")}</button>;
          if (a === "reject") return show("reject") && <button key={a} className={`btn-danger ${size}`} onClick={() => setModal("reject")}>{t("oa.reject", "Reject")}</button>;
          if (a === "cancelled") return show("status") && <button key={a} className={`btn-outline ${size} text-red-600`} onClick={() => setModal("status:cancelled")}>{t("oa.cancel", "Cancel order")}</button>;
          return show("status") && <button key={a} className={`btn-primary ${size}`} onClick={() => setModal(`status:${a}`)}>{t("oa.markas", "Mark as")} {label(a)}</button>;
        })}
        {show("delete") && <button className={`btn-outline ${size} text-red-600`} onClick={() => setModal("delete")}>{t("common.delete", "Delete")}</button>}
      </div>

      <Modal open={modal === "approve"} onClose={close} title={t("oa.approve", "Approve")} footer={<><button className="btn-outline" onClick={close}>{t("common.cancel", "Cancel")}</button><button className="btn-primary" disabled={approve.isPending} onClick={() => approve.mutate()}>{approve.isPending && <Spinner className="h-4 w-4" />}{t("oa.approve", "Approve")}</button></>}>
        <p className="mb-2">{order.orderNumber}</p>
        <label className="label" htmlFor="an">{t("oa.note", "Note")} ({t("common.optional", "optional")})</label>
        <textarea id="an" className="input" rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      </Modal>

      <Modal open={modal === "reject"} onClose={close} title={t("oa.reject", "Reject")} footer={<><button className="btn-outline" onClick={close}>{t("common.cancel", "Cancel")}</button><button className="btn-danger" disabled={text.trim().length < 3 || reject.isPending} onClick={() => reject.mutate()}>{reject.isPending && <Spinner className="h-4 w-4" />}{t("oa.reject", "Reject")}</button></>}>
        <p className="mb-2 rounded-lg bg-yellow-50 p-2 text-yellow-800">{t("oa.rejectinfo", "Rejecting cancels the order and returns the reserved stock.")}</p>
        <label className="label" htmlFor="rr">{t("oa.reason", "Reason (required)")}</label>
        <textarea id="rr" className="input" rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      </Modal>

      <Confirm open={!!modalStatus} onClose={close} busy={status.isPending} danger={modalStatus === "cancelled"} onConfirm={() => status.mutate(modalStatus)}
        title={modalStatus === "cancelled" ? t("oa.cancel", "Cancel order") : `${t("oa.markas", "Mark as")} ${label(modalStatus)}`}
        message={modalStatus === "cancelled" ? t("oa.cancelinfo", "The order will be cancelled and the stock returned.") : `${order.orderNumber}`} />

      <Confirm open={modal === "delete"} onClose={close} busy={del.isPending} onConfirm={() => del.mutate()} title={t("oa.delete", "Delete order")} confirmLabel={t("common.delete", "Delete")}
        message={t("oa.deleteinfo", "This order will disappear from everyone's list, including the customer's. Stock is returned if the order was not completed.")} />
    </>
  );
}
