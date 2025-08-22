// lib/middleware.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromRequest } from "./auth";

// Require login
export async function requireAuth(req: NextApiRequest, res: NextApiResponse) {
  const user = await getUserFromRequest(req as any); // only for Pages API
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return user;
}

// Role check
export function isAdminOrSuper(user: { role: string }) {
  return user.role === "ADMIN" || user.role === "SUPERADMIN";
}
