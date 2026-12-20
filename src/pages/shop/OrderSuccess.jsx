import { Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTitle } from "../../components/ui";

export default function OrderSuccess() {
  const { t } = useTranslation();
  useTitle(t("os.title", "Order placed"));
  const order = useLocation().state?.order;
  if (!order) return <Navigate to="/orders" replace />;
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-3xl">✅</div>
      <h1 className="mt-4 text-2xl font-bold">{t("os.title", "Order placed")}</h1>
      <p className="mt-2 text-slate-600">{t("os.num", "Order number")}: <b className="text-slate-900">{order.orderNumber}</b></p>
      <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm font-medium text-yellow-800">{t("os.msg", "Your order is waiting for admin approval.")}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to={`/orders/${order._id}`} className="btn-primary">{t("os.view", "View order")}</Link>
        <Link to="/products" className="btn-outline">{t("os.more", "Continue shopping")}</Link>
      </div>
    </div>
  );
}
