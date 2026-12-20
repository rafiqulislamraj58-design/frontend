
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { STATUS } from "../lib/format";
import { errorMessage } from "../lib/api";

export const Spinner = ({ className = "h-5 w-5" }) => (
  <svg
    className={`animate-spin ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
      className="opacity-25"
    />
    <path
      d="M4 12a8 8 0 018-8"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

export const Skeleton = ({ className = "h-4 w-full" }) => (
  <div
    className={`animate-pulse rounded bg-slate-200 ${className}`}
    aria-hidden="true"
  />
);

export const CardSkeletons = ({ n = 8 }) => (
  <div
    className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    aria-label="Loading content"
    aria-busy="true"
  >
    {Array.from({ length: Math.max(0, n) }).map((_, i) => (
      <div key={i} className="card overflow-hidden">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-2 p-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export const RowSkeletons = ({ n = 6 }) => (
  <div className="space-y-2" aria-busy="true">
    {Array.from({ length: Math.max(0, n) }).map((_, i) => (
      <Skeleton key={i} className="h-14 w-full" />
    ))}
  </div>
);

export function Empty({ title, hint, action }) {
  return (
    <div className="card flex flex-col items-center px-4 py-12 text-center">
      <div className="mb-3 text-4xl" aria-hidden="true">
        📭
      </div>
      <p className="font-semibold text-slate-700">{title}</p>

      {hint && (
        <p className="mt-1 text-sm text-slate-500">{hint}</p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const { t } = useTranslation();

  return (
    <div className="card flex flex-col items-center px-4 py-12 text-center">
      <div className="mb-3 text-4xl" aria-hidden="true">
        ⚠️
      </div>

      <p className="font-semibold text-slate-700" role="alert">
        {error
          ? errorMessage(error, t)
          : t("err.generic", "Something went wrong.")}
      </p>

      {onRetry && (
        <button
          type="button"
          className="btn-outline mt-4"
          onClick={onRetry}
        >
          {t("common.retry", "Try again")}
        </button>
      )}
    </div>
  );
}

export function Boundary({
  q,
  skeleton,
  isEmpty,
  empty,
  children,
}) {
  if (q?.isLoading) {
    return skeleton || <RowSkeletons />;
  }

  if (q?.isError) {
    return (
      <ErrorState
        error={q.error}
        onRetry={typeof q.refetch === "function" ? q.refetch : undefined}
      />
    );
  }

  if (isEmpty && isEmpty(q?.data)) {
    return empty || null;
  }

  return typeof children === "function"
    ? children(q?.data)
    : children || null;
}

export function StatusBadge({ status }) {
  const { i18n } = useTranslation();

  const s = STATUS[status] || {
    color: "bg-slate-100 text-slate-700",
    bn: status || "Unknown",
    en: status || "Unknown",
  };

  const language = i18n.language?.startsWith("bn") ? "bn" : "en";

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        s.color || "bg-slate-100 text-slate-700"
      }`}
    >
      {s[language] || s.en || status || "Unknown"}
    </span>
  );
}

export function PayBadge({ status }) {
  const { t } = useTranslation();
  const paid = status === "paid";

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        paid
          ? "bg-green-100 text-green-800"
          : "bg-orange-100 text-orange-800"
      }`}
    >
      {paid
        ? t("pay.paid", "Paid")
        : t("pay.unpaid", "Unpaid")}
    </span>
  );
}

export function Pagination({ pagination, onPage }) {
  const { t } = useTranslation();

  if (!pagination || pagination.pages <= 1) {
    return null;
  }

  const pages = Math.max(1, Number(pagination.pages) || 1);
  const page = Math.min(
    pages,
    Math.max(1, Number(pagination.page) || 1)
  );

  if (typeof onPage !== "function") {
    return null;
  }

  return (
    <nav
      className="mt-5 flex items-center justify-center gap-3 no-print"
      aria-label="Pagination"
    >
      <button
        type="button"
        className="btn-outline btn-sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        ← {t("common.prev", "Prev")}
      </button>

      <span
        className="text-sm text-slate-600"
        aria-live="polite"
      >
        {page} / {pages}
      </span>

      <button
        type="button"
        className="btn-outline btn-sm"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        {t("common.next", "Next")} →
      </button>
    </nav>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}) {
  const ref = useRef(null);
  const previousFocus = useRef(null);

  useEffect(() => {
    if (!open) return;

    previousFocus.current = document.activeElement;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }

      if (event.key === "Tab" && ref.current) {
        const elements = ref.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (!elements.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    ref.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 no-print"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl ${
          wide ? "sm:max-w-2xl" : "sm:max-w-md"
        }`}
      >
        <h3 className="mb-3 text-lg font-bold">
          {title}
        </h3>

        <div className="text-sm text-slate-600">
          {children}
        </div>

        {footer && (
          <div className="mt-5 flex justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  danger = true,
  busy,
}) {
  const { t } = useTranslation();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            type="button"
            className="btn-outline"
            onClick={onClose}
            disabled={busy}
          >
            {t("common.cancel", "Cancel")}
          </button>

          <button
            type="button"
            className={`inline-flex items-center gap-2 ${
              danger ? "btn-danger" : "btn-primary"
            }`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy && <Spinner className="h-4 w-4" />}
            {confirmLabel || t("common.confirm", "Confirm")}
          </button>
        </>
      }
    >
      {message}
    </Modal>
  );
}

export function Field({
  label,
  error,
  children,
  hint,
}) {
  return (
    <div className="min-w-0">
      {label && (
        <label className="label">
          {label}
        </label>
      )}

      {children}

      {hint && !error && (
        <p className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}

      {error && (
        <p className="err mt-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Qty({
  value = 1,
  max = 99,
  onChange,
  disabled,
}) {
  const cap = Math.max(
    1,
    Math.min(Number(max) || 99, 99)
  );

  const quantity = Math.min(
    cap,
    Math.max(1, Number(value) || 1)
  );

  if (typeof onChange !== "function") {
    return null;
  }

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-300 bg-white"
      aria-label="Quantity"
    >
      <button
        type="button"
        className="h-9 w-9 text-lg disabled:opacity-40"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>

      <span
        className="w-9 text-center text-sm font-semibold"
        aria-live="polite"
      >
        {quantity}
      </span>

      <button
        type="button"
        className="h-9 w-9 text-lg disabled:opacity-40"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= cap}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  );
}

export function Toggle({
  checked = false,
  onChange,
  label,
  disabled,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-brand-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function useTitle(title, description) {
  useEffect(() => {
    const previousTitle = document.title;

    const meta = document.querySelector(
      'meta[name="description"]'
    );

    const previousDescription = meta?.content;

    if (title) {
      document.title = title;
    }

    let descriptionMeta = meta;

    if (description !== undefined) {
      if (!descriptionMeta) {
        descriptionMeta = document.createElement("meta");
        descriptionMeta.name = "description";
        document.head.appendChild(descriptionMeta);
      }

      descriptionMeta.content = (description || "").slice(
        0,
        160
      );
    }

    return () => {
      document.title = previousTitle;

      if (descriptionMeta) {
        if (previousDescription !== undefined) {
          descriptionMeta.content = previousDescription;
        } else {
          descriptionMeta.remove();
        }
      }
    };
  }, [title, description]);
}

export function Img({
  src,
  alt = "",
  className = "",
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || "Image unavailable"}
        className={`flex items-center justify-center bg-slate-100 text-3xl text-slate-300 ${className}`}
      >
        🛒
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
