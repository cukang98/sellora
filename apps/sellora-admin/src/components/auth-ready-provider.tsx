"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { QueryProvider } from "@/components/query-provider";

export function AuthReadyProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded } = useAuth();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted || !isLoaded) {
    return null;
  }

  return <QueryProvider>{children}</QueryProvider>;
}
