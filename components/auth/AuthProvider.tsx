"use client";

import { auth, db } from "@/lib/firebase";
import { ROOT_SUPER_ADMIN_EMAIL } from "@/src/config/roles";
import type { AdminRole } from "@/types/admin";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

const AUTH_DISABLED = process.env.NEXT_PUBLIC_AUTH_DISABLED === "true";

const MOCK_USER = {
  uid: "dev-mock-uid",
  email: ROOT_SUPER_ADMIN_EMAIL,
  displayName: "Dev Super Admin",
} as unknown as User;

interface AuthState {
  user: User | null;
  role: AdminRole | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  logout: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthCtx = createContext<AuthContextValue>({
  user: null,
  role: null,
  loading: true,
  logout: async () => {},
  signInWithGoogle: async () => {},
});

export function useAuth() {
  return useContext(AuthCtx);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(
    AUTH_DISABLED
      ? { user: MOCK_USER, role: "super_admin", loading: false }
      : { user: null, role: null, loading: true }
  );

  useEffect(() => {
    if (AUTH_DISABLED) return;

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, role: null, loading: false });
        return;
      }

      const snap = await getDoc(doc(db, "users", user.uid));
      let role = snap.data()?.role as AdminRole | undefined;

      // ROOT_SUPER_ADMIN_EMAIL is always super_admin in memory.
      // Firestore write is handled server-side (register route).
      if (user.email === ROOT_SUPER_ADMIN_EMAIL) {
        role = "super_admin";
      }

      setState({ user, role: role ?? null, loading: false });
    });
    return unsub;
  }, []);

  async function logout() {
    await signOut(auth);
  }

  async function signInWithGoogle() {
    if (AUTH_DISABLED) return;
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    const token = await credential.user.getIdToken();
    await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        email: credential.user.email ?? "",
        displayName: credential.user.displayName ?? "",
      }),
    });
  }

  return (
    <AuthCtx.Provider value={{ ...state, logout, signInWithGoogle }}>{children}</AuthCtx.Provider>
  );
}
