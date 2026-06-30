import { useEffect, useState, useCallback } from "react";

type CartItem = { slug: string; qty: number };

const CART_KEY = "ngbd_cart";
const WISH_KEY = "ngbd_wish";
const RECENT_KEY = "ngbd_recent";
const EVT = "ngbd:storage";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function write<T>(key: string, val: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(val));
  window.dispatchEvent(new CustomEvent(EVT));
}

function useLocal<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(fallback);
  useEffect(() => {
    setState(read(key, fallback));
    const h = () => setState(read(key, fallback));
    window.addEventListener(EVT, h);
    window.addEventListener("storage", h);
    return () => { window.removeEventListener(EVT, h); window.removeEventListener("storage", h); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const setter = useCallback((v: T | ((prev: T) => T)) => {
    setState((prev) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      write(key, next);
      return next;
    });
  }, [key]);
  return [state, setter];
}

export function useCart() {
  const [items, setItems] = useLocal<CartItem[]>(CART_KEY, []);
  const add = (slug: string, qty = 1) => setItems((prev) => {
    const idx = prev.findIndex((i) => i.slug === slug);
    if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], qty: c[idx].qty + qty }; return c; }
    return [...prev, { slug, qty }];
  });
  const remove = (slug: string) => setItems((prev) => prev.filter((i) => i.slug !== slug));
  const update = (slug: string, qty: number) => setItems((prev) => prev.map((i) => i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  return { items, add, remove, update, clear, count };
}

export function useWishlist() {
  const [items, setItems] = useLocal<string[]>(WISH_KEY, []);
  const toggle = (slug: string) => setItems((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]);
  const has = (slug: string) => items.includes(slug);
  return { items, toggle, has, count: items.length };
}

export function useRecent() {
  const [items, setItems] = useLocal<string[]>(RECENT_KEY, []);
  const push = (slug: string) => setItems((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 8));
  return { items, push };
}

export function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const v = localStorage.getItem("ngbd_dark") === "1";
    setDark(v);
    document.documentElement.classList.toggle("dark", v);
  }, []);
  const toggle = () => {
    setDark((d) => {
      const v = !d;
      localStorage.setItem("ngbd_dark", v ? "1" : "0");
      document.documentElement.classList.toggle("dark", v);
      return v;
    });
  };
  return { dark, toggle };
}
