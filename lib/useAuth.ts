// lib/useAuth.ts
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "./clientauth";

export function useAuth() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Wait until client mounts
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const token = getToken();
    if (!token) {
      router.replace("/login");
    }
  }, [mounted, router]);
}
