import { createContext, useCallback, useContext, useState } from "react";

const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, message, type }]);
    setTimeout(() => setItems((l) => l.filter((i) => i.id !== id)), 4500);
  }, []);
  const api = { success: (m) => push(m, "success"), error: (m) => push(m, "error") };
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3 no-print" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`max-w-md rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${i.type === "error" ? "bg-red-600" : "bg-brand-700"}`}>
            {i.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
