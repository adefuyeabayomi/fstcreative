"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";
import { trackEvent } from "@/lib/analytics";

export type PackageType = "regular" | "standard" | "premium";

export type SelectedPackage = {
  serviceId: string;
  serviceSlug: string;
  serviceTitle: string;
  packageType: PackageType;
  packageLabel: string;
  servicePlanId?: string | null;
  priceNGN?: number | null;
  priceDollar?: number | null;
  packageDeal: string[];
};

export type CustomSelectionItem = {
  id: string;
  description: string;
};

type SelectionState = {
  items: SelectedPackage[];
  customItems: CustomSelectionItem[];
};

type SelectionContextValue = {
  hydrated: boolean;
  items: SelectedPackage[];
  customItems: CustomSelectionItem[];
  packageKey: (pkg: Pick<SelectedPackage, "serviceId" | "packageType">) => string;
  isSelected: (serviceId: string, packageType: PackageType) => boolean;
  selectedForService: (serviceId: string) => SelectedPackage[];
  hasService: (serviceId: string) => boolean;
  addPackage: (pkg: SelectedPackage, mode?: "replace" | "add") => "added" | "replaced" | "exists";
  removePackage: (key: string) => void;
  addCustomItem: (description: string) => void;
  removeCustomItem: (id: string) => void;
  clearSelection: () => void;
  packageCount: number;
  serviceCount: number;
  totalCount: number;
  /** True when every selected package has a known NGN price and there are no custom items. */
  hasKnownEstimate: boolean;
  estimatedTotalNGN: number | null;
  estimatedTotalUSD: number | null;
};

const GUEST_STORAGE_KEY = "fst_project_brief_selection_v1";
const ACCOUNT_STORAGE_PREFIX = "fst_project_brief_selection_v1:";
export const MAX_PACKAGES_PER_SERVICE = 3;

const SelectionContext = createContext<SelectionContextValue | undefined>(undefined);

const isSelectedPackage = (value: unknown): value is SelectedPackage => {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<SelectedPackage>;
  return (
    typeof item.serviceId === "string" &&
    typeof item.serviceSlug === "string" &&
    typeof item.serviceTitle === "string" &&
    (item.packageType === "regular" ||
      item.packageType === "standard" ||
      item.packageType === "premium") &&
    typeof item.packageLabel === "string" &&
    Array.isArray(item.packageDeal)
  );
};

const readState = (key: string): SelectionState => {
  if (typeof window === "undefined") return { items: [], customItems: [] };
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { items: [], customItems: [] };
    const parsed = JSON.parse(raw) as Partial<SelectionState>;
    const items = Array.isArray(parsed.items) ? parsed.items.filter(isSelectedPackage) : [];
    const customItems = Array.isArray(parsed.customItems)
      ? parsed.customItems.filter(
          (entry): entry is CustomSelectionItem =>
            Boolean(entry) &&
            typeof entry === "object" &&
            typeof (entry as CustomSelectionItem).id === "string" &&
            typeof (entry as CustomSelectionItem).description === "string",
        )
      : [];
    return { items, customItems };
  } catch {
    return { items: [], customItems: [] };
  }
};

const writeState = (key: string, state: SelectionState) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Storage may be full or disabled; the in-memory state still works.
  }
};

const mergeStates = (base: SelectionState, incoming: SelectionState): SelectionState => {
  const items = [...base.items];
  for (const item of incoming.items) {
    const exists = items.some(
      (entry) => entry.serviceId === item.serviceId && entry.packageType === item.packageType,
    );
    if (!exists) items.push(item);
  }
  const customItems = [...base.customItems];
  for (const item of incoming.customItems) {
    if (!customItems.some((entry) => entry.description === item.description)) {
      customItems.push(item);
    }
  }
  return { items, customItems };
};

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const userEmail = auth.user?.email?.trim().toLowerCase() || "";
  const storageKey = userEmail ? `${ACCOUNT_STORAGE_PREFIX}${userEmail}` : GUEST_STORAGE_KEY;

  const [state, setState] = useState<SelectionState>({ items: [], customItems: [] });
  const [hydrated, setHydrated] = useState(false);
  const activeKeyRef = useRef(GUEST_STORAGE_KEY);

  // Hydrate and merge guest selection into the account once signed in.
  useEffect(() => {
    if (!auth.isReady) return;
    const key = userEmail ? `${ACCOUNT_STORAGE_PREFIX}${userEmail}` : GUEST_STORAGE_KEY;

    let next = readState(key);
    if (userEmail) {
      const guest = readState(GUEST_STORAGE_KEY);
      if (guest.items.length || guest.customItems.length) {
        next = mergeStates(next, guest);
        writeState(key, next);
        try {
          window.localStorage.removeItem(GUEST_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    }
    activeKeyRef.current = key;
    setState(next);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isReady, userEmail]);

  // Persist on every change after hydration.
  useEffect(() => {
    if (!hydrated) return;
    writeState(activeKeyRef.current, state);
  }, [state, hydrated]);

  // Keep the active key aligned in case auth resolves after first paint.
  useEffect(() => {
    if (!hydrated) return;
    activeKeyRef.current = storageKey;
  }, [storageKey, hydrated]);

  const packageKey = useCallback(
    (pkg: Pick<SelectedPackage, "serviceId" | "packageType">) =>
      `${pkg.serviceId}::${pkg.packageType}`,
    [],
  );

  const isSelected = useCallback(
    (serviceId: string, packageType: PackageType) =>
      state.items.some((item) => item.serviceId === serviceId && item.packageType === packageType),
    [state.items],
  );

  const selectedForService = useCallback(
    (serviceId: string) => state.items.filter((item) => item.serviceId === serviceId),
    [state.items],
  );

  const hasService = useCallback(
    (serviceId: string) => state.items.some((item) => item.serviceId === serviceId),
    [state.items],
  );

  const addPackage = useCallback<SelectionContextValue["addPackage"]>(
    (pkg, mode = "replace") => {
      const sameTier = state.items.some(
        (item) => item.serviceId === pkg.serviceId && item.packageType === pkg.packageType,
      );
      if (sameTier) return "exists";
      const sameService = state.items.filter((item) => item.serviceId === pkg.serviceId);
      if (sameService.length > 0 && mode === "replace") {
        setState((current) => ({
          ...current,
          items: [...current.items.filter((item) => item.serviceId !== pkg.serviceId), pkg],
        }));
        trackEvent("package_changed", {
          service: pkg.serviceSlug,
          packageType: pkg.packageType,
          mode,
        });
        return "replaced";
      }
      if (sameService.length >= MAX_PACKAGES_PER_SERVICE) return "exists";
      setState((current) => ({ ...current, items: [...current.items, pkg] }));
      trackEvent("package_added_to_brief", {
        service: pkg.serviceSlug,
        packageType: pkg.packageType,
        mode,
      });
      return sameService.length > 0 ? "replaced" : "added";
    },
    [state.items],
  );

  const removePackage = useCallback((key: string) => {
    let removed: SelectedPackage | null = null;
    setState((current) => {
      const [serviceId, packageType] = key.split("::");
      removed =
        current.items.find(
          (item) => item.serviceId === serviceId && item.packageType === packageType,
        ) ?? null;
      return {
        ...current,
        items: current.items.filter(
          (item) => !(item.serviceId === serviceId && item.packageType === packageType),
        ),
      };
    });
    if (removed) {
      const item = removed as SelectedPackage;
      trackEvent("package_removed_from_brief", {
        service: item.serviceSlug,
        packageType: item.packageType,
      });
      toast(`Removed ${item.serviceTitle} · ${item.packageType}`, {
        action: {
          label: "Undo",
          onClick: () => {
            setState((current) => {
              if (
                current.items.some(
                  (entry) =>
                    entry.serviceId === item.serviceId &&
                    entry.packageType === item.packageType,
                )
              ) {
                return current;
              }
              return { ...current, items: [...current.items, item] };
            });
          },
        },
      });
    }
  }, []);

  const addCustomItem = useCallback((description: string) => {
    const trimmed = description.trim();
    if (!trimmed) return;
    setState((current) => ({
      ...current,
      customItems: [
        ...current.customItems,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, description: trimmed },
      ],
    }));
  }, []);

  const removeCustomItem = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      customItems: current.customItems.filter((item) => item.id !== id),
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setState({ items: [], customItems: [] });
  }, []);

  const value = useMemo<SelectionContextValue>(() => {
    const serviceCount = new Set(state.items.map((item) => item.serviceId)).size;
    const customCount = state.customItems.length;
    const totalCount = state.items.length + customCount;
    const hasKnownEstimate =
      state.items.length > 0 &&
      customCount === 0 &&
      state.items.every((item) => typeof item.priceNGN === "number");
    const estimatedTotalNGN = hasKnownEstimate
      ? state.items.reduce((sum, item) => sum + (item.priceNGN ?? 0), 0)
      : null;
    const allHaveUsd =
      state.items.length > 0 &&
      customCount === 0 &&
      state.items.every((item) => typeof item.priceDollar === "number");
    const estimatedTotalUSD = allHaveUsd
      ? state.items.reduce((sum, item) => sum + (item.priceDollar ?? 0), 0)
      : null;

    return {
      hydrated,
      items: state.items,
      customItems: state.customItems,
      packageKey,
      isSelected,
      selectedForService,
      hasService,
      addPackage,
      removePackage,
      addCustomItem,
      removeCustomItem,
      clearSelection,
      packageCount: state.items.length,
      serviceCount,
      totalCount,
      hasKnownEstimate,
      estimatedTotalNGN,
      estimatedTotalUSD,
    };
  }, [
    hydrated,
    state,
    packageKey,
    isSelected,
    selectedForService,
    hasService,
    addPackage,
    removePackage,
    addCustomItem,
    removeCustomItem,
    clearSelection,
  ]);

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection(): SelectionContextValue {
  const context = useContext(SelectionContext);
  if (!context) {
    throw new Error("useSelection must be used within a SelectionProvider");
  }
  return context;
}
