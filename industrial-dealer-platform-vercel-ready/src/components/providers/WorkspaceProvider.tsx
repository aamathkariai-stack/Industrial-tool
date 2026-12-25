"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CatalogProduct } from "@/types/catalog";
import {
  type CartEntry,
  type RfqEntry,
  WorkspaceDrawer,
} from "@/components/drawers/WorkspaceDrawer";

const STORAGE_KEY = "kronos_procurement_state_v1";

interface WorkspaceContextValue {
  cartItems: CartEntry[];
  rfqItems: RfqEntry[];
  compareIds: string[];
  cartCount: number;
  rfqCount: number;
  addToCart: (product: CatalogProduct) => void;
  addToRfq: (product: CatalogProduct, contextNote?: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  openDrawer: (tab: "cart" | "rfq") => void;
  closeDrawer: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [rfqItems, setRfqItems] = useState<RfqEntry[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"cart" | "rfq">("cart");
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted procurement state on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          cartItems?: CartEntry[];
          rfqItems?: RfqEntry[];
          compareIds?: string[];
        };
        if (Array.isArray(parsed.cartItems)) setCartItems(parsed.cartItems);
        if (Array.isArray(parsed.rfqItems)) setRfqItems(parsed.rfqItems);
        if (Array.isArray(parsed.compareIds)) setCompareIds(parsed.compareIds);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cartItems, rfqItems, compareIds })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [cartItems, rfqItems, compareIds, hydrated]);

  const addToCart = useCallback((product: CatalogProduct) => {
    if (product.pricingPolicy !== "public_checkout") return;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const addToRfq = useCallback((product: CatalogProduct, contextNote?: string) => {
    setRfqItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1, note: contextNote ?? i.note }
            : i
        );
      }
      return [...prev, { product, quantity: 1, note: contextNote }];
    });
  }, []);

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const openDrawer = useCallback((tab: "cart" | "rfq") => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const updateCartQty = useCallback((productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const updateRfqQty = useCallback((productId: string, delta: number) => {
    setRfqItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      cartItems,
      rfqItems,
      compareIds,
      cartCount,
      rfqCount: rfqItems.length,
      addToCart,
      addToRfq,
      toggleCompare,
      clearCompare,
      openDrawer,
      closeDrawer,
    }),
    [
      cartItems,
      rfqItems,
      compareIds,
      cartCount,
      addToCart,
      addToRfq,
      toggleCompare,
      clearCompare,
      openDrawer,
      closeDrawer,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      <WorkspaceDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={closeDrawer}
        cartItems={cartItems}
        rfqItems={rfqItems}
        onUpdateCartQty={updateCartQty}
        onRemoveCartItem={(id) =>
          setCartItems((prev) => prev.filter((i) => i.product.id !== id))
        }
        onUpdateRfqQty={updateRfqQty}
        onRemoveRfqItem={(id) =>
          setRfqItems((prev) => prev.filter((i) => i.product.id !== id))
        }
        onClearRfq={() => setRfqItems([])}
      />
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return ctx;
}
