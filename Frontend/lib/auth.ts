import { useSyncExternalStore } from "react";

/** The signed-in customer, shared by every component that calls useAuth(). */
export type Customer = {
  name: string | null;
  email: string;
  /** A contact number they typed in, never verified. */
  phone?: string | null;
  /** Where to deliver, the default first. undefined: the API couldn't be reached. */
  addresses?: Address[];
};

export type AddressInput = { area: string; address: string; landmark: string };
export type Address = AddressInput & { id: number; isDefault: boolean };

/** The API refuses more than this. */
export const MAX_ADDRESSES = 10;

export type AuthState =
  | { status: "signed-out" }
  | { status: "loading" }
  | { status: "signed-in"; customer: Customer };

/** An error whose message can be shown to the customer. */
export class AuthError extends Error {}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** False when the Firebase settings are missing, which hides the account button. */
export const authEnabled = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
);

/** Remembers that someone signed in here, so other visitors never download Firebase. */
const HINT_KEY = "wonder-bakery-signed-in";
const SIGNED_OUT: AuthState = { status: "signed-out" };

let state: AuthState = SIGNED_OUT;
let restoreStarted = false;
const listeners = new Set<() => void>();

function setState(next: AuthState) {
  state = next;
  try {
    if (next.status === "signed-in") localStorage.setItem(HINT_KEY, "1");
    else if (next.status === "signed-out") localStorage.removeItem(HINT_KEY);
  } catch {
    // storage blocked: they'll have to sign in again next visit
  }
  listeners.forEach((listener) => listener());
}

function hasHint() {
  try {
    return localStorage.getItem(HINT_KEY) !== null;
  } catch {
    return false;
  }
}

type Firebase = typeof import("@/lib/firebase");
let firebase: Firebase | null = null;
let loading: Promise<Firebase> | null = null;

/** Call before the customer can press "Continue with Google": see signInWithGoogle. */
export function loadFirebase(): Promise<Firebase> {
  loading ??= import("@/lib/firebase").then(
    (loaded) => {
      firebase = loaded;
      // Covers signing out in another tab.
      loaded.auth.onAuthStateChanged((user) => {
        if (!user && state.status === "signed-in") setState(SIGNED_OUT);
      });
      return loaded;
    },
    (error) => {
      loading = null; // let the next attempt try again
      throw error;
    },
  );
  return loading;
}

class ApiError extends Error {
  constructor(readonly status: number, /** What went wrong, in words for the customer. */ readonly reason?: string) {
    super(`The bakery API answered ${status}`);
  }
}

/** Calls the API as the signed-in customer. */
export async function callApi<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = await (await loadFirebase()).auth.currentUser?.getIdToken();
  if (!token) throw new ApiError(401);
  const response = await fetch(API_URL + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body !== undefined && { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const { error } = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(response.status, error);
  }
  return (await response.json()) as T;
}

/** Creates the account on a first sign-in, or refreshes it. */
async function register() {
  const { customer } = await callApi<{ customer: Customer }>("POST", "/api/auth/login");
  setState({ status: "signed-in", customer });
}

/** Picks up an earlier sign-in after a page load. */
async function restore() {
  setState({ status: "loading" });
  try {
    const { auth } = await loadFirebase();
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) return setState(SIGNED_OUT);

    try {
      const { customer } = await callApi<{ customer: Customer }>("GET", "/api/me");
      setState({ status: "signed-in", customer });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return await register();
      if (error instanceof ApiError && error.status === 401) {
        await auth.signOut();
        return setState(SIGNED_OUT);
      }
      // The API is down, but they are still signed in to Google.
      setState({ status: "signed-in", customer: { name: user.displayName, email: user.email ?? "" } });
    }
  } catch (error) {
    console.error(error);
    // Not setState: keep the hint, so the next page load tries again.
    state = SIGNED_OUT;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!restoreStarted) {
    restoreStarted = true;
    if (authEnabled && hasHint()) void restore();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, () => state, () => SIGNED_OUT);
}

const GOOGLE_ERRORS: Record<string, string> = {
  "auth/popup-closed-by-user": "The Google window was closed before you finished. Please try again.",
  "auth/cancelled-popup-request": "The Google window was closed before you finished. Please try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/network-request-failed": "Could not reach Google. Check your connection and try again.",
  "auth/user-disabled": "This account has been turned off. Please contact the bakery.",
};

/**
 * Must run directly in a click handler, with loadFirebase() already finished:
 * browsers block the Google window if anything is awaited before it opens.
 */
export async function signInWithGoogle(): Promise<void> {
  if (!firebase) throw new AuthError("Sign-in is still loading. Please try again.");
  const { auth, openGoogleSignIn } = firebase;
  try {
    await openGoogleSignIn();
  } catch (error) {
    const message = GOOGLE_ERRORS[(error as { code?: string }).code ?? ""];
    if (!message) console.error(error);
    throw new AuthError(message ?? "Google sign-in did not work. Please try again.");
  }
  try {
    await register();
  } catch (error) {
    console.error(error);
    await auth.signOut();
    throw new AuthError("We could not sign you in just now. Please try again in a little while.");
  }
}

export async function signOut(): Promise<void> {
  await (await loadFirebase()).auth.signOut();
  setState(SIGNED_OUT);
}

/** Reads what people type ("+91 98765 43210", "098765 43210") as 10 digits, or null if it isn't a mobile number. */
export function parseMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** True once we know who an order is for and where it goes. */
export const hasOrderDetails = ({ name, phone, addresses }: Customer) => Boolean(name && phone && addresses?.length);

/** Turns a failed callApi() into an error whose message can be shown. `fallback` is for when the API gave no reason. */
export function readableError(error: unknown, fallback: string): AuthError {
  if (error instanceof ApiError && error.status === 401) return new AuthError("Please sign out and sign in again.");
  if (error instanceof ApiError && error.status < 500 && error.reason) return new AuthError(error.reason);
  console.error(error);
  return new AuthError(fallback);
}

/** Changes the account. The API answers with the whole customer, which every component then sees. */
async function change(method: string, path: string, body?: unknown): Promise<Customer> {
  try {
    const { customer } = await callApi<{ customer: Customer }>(method, path, body);
    setState({ status: "signed-in", customer });
    return customer;
  } catch (error) {
    throw readableError(error, "Could not save that. Check your connection and try again.");
  }
}

/** `phone` is 10 digits, from parseMobile(). */
export const saveProfile = (profile: { name: string; phone: string }) => change("PATCH", "/api/me", profile);

/** Replaces the address with this id, or adds a new one without it. */
export const saveAddress = (address: AddressInput, id?: number) =>
  id === undefined ? change("POST", "/api/me/addresses", address) : change("PUT", `/api/me/addresses/${id}`, address);

export async function makeDefaultAddress(id: number): Promise<void> {
  await change("PUT", `/api/me/addresses/${id}/default`);
}

export async function deleteAddress(id: number): Promise<void> {
  await change("DELETE", `/api/me/addresses/${id}`);
}

/** Tries again after the API couldn't be reached. */
export async function reloadCustomer(): Promise<void> {
  try {
    await register();
  } catch (error) {
    console.error(error);
    throw new AuthError("Still not working. Please try again in a little while.");
  }
}
