// src/useUser.js
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export default function useUser() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // initial session
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null);
    });

    // listen for changes
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  return user;
}