import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "./api";
import { useAuth } from "../context/Auth";

export const useSettings = () =>
  useQuery({ queryKey: ["settings"], queryFn: async () => unwrap(await api.get("/settings")), staleTime: 5 * 60 * 1000 });

export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: async () => unwrap(await api.get("/categories")), staleTime: 5 * 60 * 1000 });

export const useCart = () => {
  const { user } = useAuth();
  return useQuery({ queryKey: ["cart"], queryFn: async () => unwrap(await api.get("/cart")), enabled: !!user && user.role === "customer" });
};

export const useAddresses = () => {
  const { user } = useAuth();
  return useQuery({ queryKey: ["addresses"], queryFn: async () => unwrap(await api.get("/addresses")), enabled: !!user });
};

export const useDebounced = (value, ms = 400) => {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id); }, [value, ms]);
  return v;
};
