"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";

export function AuthReadyProvider({ children }: { children: ReactNode }) {
  const { isLoaded } = useAuth();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted || !isLoaded) {
    return null;
  }

  return <>{children}</>;
}
