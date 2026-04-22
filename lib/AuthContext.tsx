import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import * as auth from "./auth";
import { setToken } from "./httpClient";

type AuthState = {
  token: string | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    auth.getToken().then((stored) => {
      if (stored) {
        setTokenState(stored);
        setToken(stored);
      }
      setIsLoading(false);
    });
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await auth.login(email, password);
    await auth.saveToken(res.access_token);
    setTokenState(res.access_token);
    setToken(res.access_token);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const res = await auth.register(email, password);
    await auth.saveToken(res.access_token);
    setTokenState(res.access_token);
    setToken(res.access_token);
  }, []);

  const signOut = useCallback(async () => {
    await auth.removeToken();
    setTokenState(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
