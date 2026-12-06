"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PerfumeDTO } from "@/lib/types";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  isAdmin: boolean;
}

export interface CartItemClient {
  id: string;
  perfumeId: string;
  sizeMl: number;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
  perfume: PerfumeDTO;
}

interface PendingAction {
  type: "cart";
  perfumeId: string;
  sizeMl: number;
  quantity: number;
}

interface AppContextValue {
  user: SessionUser | null;
  loadingUser: boolean;
  cartItems: CartItemClient[];
  cartCount: number;
  subtotalInr: number;
  wishlistIds: string[];
  toast: string | null;
  showToast: (msg: string) => void;
  refreshAuthAndCart: () => Promise<void>;
  addToCart: (perfumeId: string, sizeMl: number, quantity?: number) => Promise<boolean>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  toggleWishlist: (perfumeId: string) => Promise<void>;
  logout: () => Promise<void>;
  consumePendingAction: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);
const PENDING_KEY = "tgp_pending_cart_action";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemClient[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [subtotalInr, setSubtotalInr] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const fetchCartAndWishlist = useCallback(async () => {
    try {
      const [cartRes, wishRes] = await Promise.all([
        fetch("/api/cart", { cache: "no-store" }),
        fetch("/api/wishlist", { cache: "no-store" }),
      ]);
      if (cartRes.ok) {
        const c = await cartRes.json();
        setCartItems(c.items || []);
        setCartCount(c.count || 0);
        setSubtotalInr(c.subtotalInr || 0);
      }
      if (wishRes.ok) {
        const w = await wishRes.json();
        setWishlistIds(w.perfumeIds || []);
      }
    } catch {
      // ignore network error on background sync
    }
  }, []);

  const refreshAuthAndCart = useCallback(async () => {
    setLoadingUser(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        await fetchCartAndWishlist();
      } else {
        setUser(null);
        setCartItems([]);
        setCartCount(0);
        setSubtotalInr(0);
        setWishlistIds([]);
      }
    } finally {
      setLoadingUser(false);
    }
  }, [fetchCartAndWishlist]);

  useEffect(() => {
    refreshAuthAndCart();
  }, [refreshAuthAndCart]);

  const addToCart = useCallback(
    async (perfumeId: string, sizeMl: number, quantity = 1): Promise<boolean> => {
      if (!user) {
        const pending: PendingAction = { type: "cart", perfumeId, sizeMl, quantity };
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
        showToast("Please sign in or register with your email to add items to your bag.");
        router.push("/auth?next=/cart");
        return false;
      }

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ perfumeId, sizeMl, quantity }),
      });

      if (res.status === 401) {
        const pending: PendingAction = { type: "cart", perfumeId, sizeMl, quantity };
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
        router.push("/auth?next=/cart");
        return false;
      }

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not add to bag.");
        return false;
      }

      setCartItems(data.items || []);
      setCartCount(data.count || 0);
      setSubtotalInr(data.subtotalInr || 0);
      showToast("Added to your bag & synced to your email account.");
      return true;
    },
    [user, router, showToast]
  );

  const consumePendingAction = useCallback(async () => {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return;
    sessionStorage.removeItem(PENDING_KEY);
    try {
      const pending = JSON.parse(raw) as PendingAction;
      if (pending.type === "cart") {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            perfumeId: pending.perfumeId,
            sizeMl: pending.sizeMl,
            quantity: pending.quantity,
          }),
        });
        await fetchCartAndWishlist();
        showToast("Your selected perfume was added to your bag.");
      }
    } catch {
      // ignore malformed pending action
    }
  }, [fetchCartAndWishlist, showToast]);

  const updateCartQty = useCallback(async (itemId: string, quantity: number) => {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    if (res.ok) {
      const data = await res.json();
      setCartItems(data.items || []);
      setCartCount(data.count || 0);
      setSubtotalInr(data.subtotalInr || 0);
    }
  }, []);

  const removeCartItem = useCallback(async (itemId: string) => {
    const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setCartItems(data.items || []);
      setCartCount(data.count || 0);
      setSubtotalInr(data.subtotalInr || 0);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (perfumeId: string) => {
      if (!user) {
        showToast("Sign in with your email to save favorites across devices.");
        router.push("/auth");
        return;
      }
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ perfumeId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(data.perfumeIds || []);
      }
    },
    [user, router, showToast]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCartItems([]);
    setCartCount(0);
    setSubtotalInr(0);
    setWishlistIds([]);
    showToast("Signed out. Your cart & orders stay saved under your email.");
    router.push("/");
  }, [router, showToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        cartItems,
        cartCount,
        subtotalInr,
        wishlistIds,
        toast,
        showToast,
        refreshAuthAndCart,
        addToCart,
        updateCartQty,
        removeCartItem,
        toggleWishlist,
        logout,
        consumePendingAction,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm border border-[#BFA15E] bg-[#0F0F0F] px-5 py-3 text-sm text-[#F2E8D6] shadow-2xl"
        >
          <span className="mr-2 font-mono text-xs uppercase tracking-widest text-[#BFA15E]">
            Atelier
          </span>
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
