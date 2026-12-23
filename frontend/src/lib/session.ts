import { useSyncExternalStore } from "react";

const KEY = "financy:token";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const getToken = () => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);

/** "Lembrar-me" marcado sobrevive ao fechamento do navegador; desmarcado, não. */
export function saveToken(token: string, remember: boolean) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
  notify();
}

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Sair em uma aba encerra a sessão nas outras.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useToken = () => useSyncExternalStore(subscribe, getToken);
