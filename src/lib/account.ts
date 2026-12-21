import { createSignal, onSettled } from "solid-js";
import { clearAccountHint, readAccountHint } from "./account-hint";

const [account, setAccount] = createSignal<string | undefined>(
  typeof document === "undefined"
    ? undefined
    : readAccountHint(document.cookie)?.id,
);

export const publishedAccount = account;

export function publishAccount(id: string) {
  if (account() !== id) setAccount(id);
}

export function forgetAccount() {
  if (typeof document !== "undefined") clearAccountHint();
  setAccount(undefined);
}

export function useAccount(): () => string | undefined {
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    setMounted(true);
  });
  return () => (mounted() ? account() : undefined);
}
