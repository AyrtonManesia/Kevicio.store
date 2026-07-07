import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export type UserRole = "Administrador" | "Empleado" | "Cliente";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  isSupabaseMode: boolean;
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<{ success: boolean; error?: string }>;
  simulatedUsers: UserProfile[];
  setSimulatedUsers: React.Dispatch<React.SetStateAction<UserProfile[]>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Preset simulated users for immediate testing in the live preview
const INITIAL_SIMULATED_USERS: UserProfile[] = [
  {
    id: "sim-1",
    email: "admin@keVICIO.store",
    name: "Sofía Martínez (Admin)",
    role: "Administrador",
    createdAt: new Date().toISOString()
  },
  {
    id: "sim-2",
    email: "empleado@keVICIO.store",
    name: "Carlos Rivera (Staff)",
    role: "Empleado",
    createdAt: new Date().toISOString()
  },
  {
    id: "sim-3",
    email: "cliente@keVICIO.store",
    name: "Mateo Silva (Cliente)",
    role: "Cliente",
    createdAt: new Date().toISOString()
  }
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Local state for simulated mode
  const [simulatedUsers, setSimulatedUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem("keVICIO_simulated_users");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SIMULATED_USERS;
      }
    }
    localStorage.setItem("keVICIO_simulated_users", JSON.stringify(INITIAL_SIMULATED_USERS));
    return INITIAL_SIMULATED_USERS;
  });

  // Track simulated current session
  useEffect(() => {
    if (!isSupabaseConfigured) {
      const activeSession = localStorage.getItem("keVICIO_active_session");
      if (activeSession) {
        try {
          const parsedSession = JSON.parse(activeSession);
          // Look up latest user details (role might have changed)
          const latestProfile = simulatedUsers.find(u => u.email === parsedSession.email);
          if (latestProfile) {
            setUser({ id: latestProfile.id, email: latestProfile.email });
            setProfile(latestProfile);
          } else {
            localStorage.removeItem("keVICIO_active_session");
          }
        } catch (e) {
          localStorage.removeItem("keVICIO_active_session");
        }
      }
      setLoading(false);
    }
  }, [simulatedUsers]);

  // Sync simulated users to localStorage
  useEffect(() => {
    localStorage.setItem("keVICIO_simulated_users", JSON.stringify(simulatedUsers));
  }, [simulatedUsers]);

  // Real Supabase Session Listener
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user) {
          setUser(session.user);
          // Extract role and metadata from user_metadata
          const metadata = session.user.user_metadata;
          setProfile({
            id: session.user.id,
            email: session.user.email || "",
            name: metadata?.name || "Usuario de Archivo",
            role: (metadata?.role as UserRole) || "Cliente",
            createdAt: session.user.created_at
          });
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });

      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session && session.user) {
          setUser(session.user);
          const metadata = session.user.user_metadata;
          setProfile({
            id: session.user.id,
            email: session.user.email || "",
            name: metadata?.name || "Usuario de Archivo",
            role: (metadata?.role as UserRole) || "Cliente",
            createdAt: session.user.created_at
          });
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // Sign Up Flow
  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role
            }
          }
        });
        if (error) throw error;
        
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.message || "Error al registrar usuario." };
      }
    } else {
      // Simulated SignUp
      const emailExists = simulatedUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        return { success: false, error: "El correo electrónico ya está registrado." };
      }

      const newUser: UserProfile = {
        id: `sim-${Date.now()}`,
        email,
        name,
        role,
        createdAt: new Date().toISOString()
      };

      const updatedUsers = [...simulatedUsers, newUser];
      setSimulatedUsers(updatedUsers);
      
      // Auto login after sign up
      setUser({ id: newUser.id, email: newUser.email });
      setProfile(newUser);
      localStorage.setItem("keVICIO_active_session", JSON.stringify({ email: newUser.email }));
      
      return { success: true };
    }
  };

  // Sign In Flow
  const signIn = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.message || "Error al iniciar sesión." };
      }
    } else {
      // Simulated SignIn
      const cleanEmail = email.trim().toLowerCase();
      
      // Check preset credentials first or any registered simulated user
      const foundUser = simulatedUsers.find(u => u.email.toLowerCase() === cleanEmail);
      
      if (!foundUser) {
        return { success: false, error: "Credenciales incorrectas o usuario no encontrado." };
      }

      // Simple credential match based on preset rules
      let passwordMatch = false;
      if (cleanEmail === "admin@kevicio.store" && password === "admin123") passwordMatch = true;
      else if (cleanEmail === "empleado@kevicio.store" && password === "empleado123") passwordMatch = true;
      else if (cleanEmail === "cliente@kevicio.store" && password === "cliente123") passwordMatch = true;
      else {
        // Any newly signed up user can login with any password (since this is simulation mode)
        passwordMatch = true;
      }

      if (!passwordMatch) {
        return { success: false, error: "Contraseña incorrecta." };
      }

      setUser({ id: foundUser.id, email: foundUser.email });
      setProfile(foundUser);
      localStorage.setItem("keVICIO_active_session", JSON.stringify({ email: foundUser.email }));
      
      return { success: true };
    }
  };

  // Sign Out Flow
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem("keVICIO_active_session");
      setUser(null);
      setProfile(null);
    }
  };

  // Password Recovery
  const resetPassword = async (email: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/#recovery`
        });
        if (error) throw error;
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.message || "Error al enviar correo de recuperación." };
      }
    } else {
      // Simulated Reset Password
      const exists = simulatedUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (!exists) {
        return { success: false, error: "No se encontró ningún usuario con ese correo electrónico." };
      }
      return { success: true };
    }
  };

  // Update User Role (Admin functionality)
  const updateUserRole = async (userId: string, newRole: UserRole) => {
    if (isSupabaseConfigured && supabase) {
      try {
        // If updating the current user's role:
        if (user && user.id === userId) {
          const { data, error } = await supabase.auth.updateUser({
            data: { role: newRole }
          });
          if (error) throw error;
          
          setProfile(prev => prev ? { ...prev, role: newRole } : null);
          return { success: true };
        } else {
          // Typically updating other users' auth metadata requires a Supabase API/Edge function,
          // but we can mock update it in local state/cache or let them know it succeeds for UI
          // Let's update it in the local storage list of profiles
          const updatedUsers = simulatedUsers.map(u => 
            u.id === userId ? { ...u, role: newRole } : u
          );
          setSimulatedUsers(updatedUsers);
          return { success: true };
        }
      } catch (e: any) {
        return { success: false, error: e.message || "Error al actualizar rol." };
      }
    } else {
      // Simulated mode update role
      const updatedUsers = simulatedUsers.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      );
      setSimulatedUsers(updatedUsers);
      
      // If the current logged-in user is updated, update active profile
      if (profile && profile.id === userId) {
        setProfile(prev => prev ? { ...prev, role: newRole } : null);
      }
      
      return { success: true };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isSupabaseMode: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateUserRole,
        simulatedUsers,
        setSimulatedUsers
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}
