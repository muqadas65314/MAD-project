import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  deleteAccount,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
  UserProfile,
} from "../database/users";

type AuthContextType = {
  user: UserProfile | null;
  loading: boolean;
  signUp: (data: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  /** Ends the session only. The account stays, so the user can sign in again. */
  signOut: () => Promise<void>;
  /** Permanently deletes the account (needs the password). */
  removeAccount: (password: string) => Promise<void>;
  updateProfile: (updates: {
    name?: string;
    phone?: string;
    avatarUri?: string | null;
  }) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setUser(await getCurrentUser());
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signUp: AuthContextType["signUp"] = async (data) => {
    await registerUser(data);
  };

  const signIn: AuthContextType["signIn"] = async (email, password) => {
    setUser(await loginUser(email, password));
  };

  const signOut = async () => {
    await logoutUser();
    setUser(null);
  };

  const removeAccount = async (password: string) => {
    if (!user) throw new Error("Please sign in first.");
    await deleteAccount(user.email, password);
    setUser(null);
  };

  const updateProfile: AuthContextType["updateProfile"] = async (updates) => {
    if (!user) throw new Error("Please sign in first.");
    setUser(await updateUserProfile(user.email, updates));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signUp, signIn, signOut, removeAccount, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
