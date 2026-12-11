import { toast } from "sonner";
import { NETWORK_TOAST_ID } from "./constants";

export function isNetworkError(error: unknown): boolean {
  const candidate = error as { response?: unknown; code?: string } | null;
  return Boolean(
    candidate &&
      !candidate.response &&
      (candidate.code === "ERR_NETWORK" ||
        candidate.code === "ECONNABORTED" ||
        candidate.code === "ETIMEDOUT" ||
        candidate.code === "ERR_CANCELED" ||
        candidate.code === undefined),
  );
}

export function notifyNetworkFailure() {
  toast.error("Unable to reach the server. We will keep trying when your connection returns.", {
    id: NETWORK_TOAST_ID,
    duration: Infinity,
  });
}

export function notifyNetworkRestored() {
  toast.success("Connection restored.", { id: NETWORK_TOAST_ID, duration: 2500 });
}

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
}

/** Wait for the browser to report connectivity before a refresh is retried. */
export async function waitForNetwork(): Promise<void> {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;

  if (navigator.onLine) {
    await delay(750);
    return;
  }

  await new Promise<void>((resolve) => {
    const onOnline = () => {
      window.removeEventListener("online", onOnline);
      notifyNetworkRestored();
      resolve();
    };
    window.addEventListener("online", onOnline, { once: true });
  });
}
