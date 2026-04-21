import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      // Determine role based on email (simple logic for demo)
      const role = email.includes("admin") ? "admin" : "user";

      // Update user metadata with role if needed
      if (data.user && !data.user.user_metadata?.role) {
        await supabase.auth.updateUser({
          data: { role },
        });
      }

      return { success: true, user: { ...data.user, role } };
    } catch (error) {
      console.error("Auth Fail:", error);
      return {
        success: false,
        message: "Network Error: Could not reach Dharma Hub.",
      };
    }
  };

  const signup = async (userData) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            role: userData.role || "user",
            ...userData,
          },
        },
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return {
        success: true,
        message:
          "Account Created Successfully. Please check your email for verification.",
      };
    } catch (error) {
      console.error("Signup Fail:", error);
      return {
        success: false,
        message: "Network Error: Could not reach Sanctuary API.",
      };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const getUserRole = () => {
    if (!user) return null;
    return (
      user.user_metadata?.role ||
      (user.email?.includes("admin") ? "admin" : "user")
    );
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, signup, loading, getUserRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
