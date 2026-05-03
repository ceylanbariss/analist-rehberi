"use client";

import { auth, db } from "@/lib/firebase";
import type { AdminRole } from "@/types/admin";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface AuthState {
  user: User | null;
  role: AdminRole | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  logout: () => Promise<void>;
}

const AuthCtx = createContext<AuthContextValue>({
  user: null,
  role: null,
  loading: true,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthCtx);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, role: null, loading: true });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, role: null, loading: false });
        return;
      }
      const snap = await getDoc(doc(db, "users", user.uid));
      const role = (snap.data()?.role as AdminRole) ?? null;
      setState({ user, role, loading: false });
    });
    return unsub;
  }, []);

  async function logout() {
    await signOut(auth);
  }

  return <AuthCtx.Provider value={{ ...state, logout }}>{children}</AuthCtx.Provider>;
}
