// pages/api/todos/[id].ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../../lib/prisma";
import { requireAuth } from "../../../../../lib/middleware";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid id" });
  }

  const user = await requireAuth(req, res);
  if (!user) return;

  const todo = await prisma.todo.findUnique({
    where: { id },
    include: { user: { select: { id: true, email: true, role: true } } },
  });

  if (!todo) return res.status(404).json({ error: "Todo not found" });

  const isAdmin = user.role === "ADMIN";
  const isSuperAdmin = user.role === "SUPERADMIN";
  const isOwner = todo.userId === user.id;

 
  if (req.method === "GET") {
    if (!(isAdmin || isSuperAdmin || isOwner)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    return res.json(todo);
  }


  if (req.method === "PUT") {
    if (!(isAdmin || isSuperAdmin || isOwner)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { title, completed } = req.body;
    const data: any = {};
    if (typeof title === "string") data.title = title;
    if (typeof completed === "boolean") data.completed = completed;

    const updated = await prisma.todo.update({
      where: { id },
      data,
      include: { user: { select: { id: true, email: true, role: true } } },
    });

    return res.json(updated);
  }

  if (req.method === "DELETE") {
    if (!isAdmin) {
      return res.status(403).json({ error: "Forbidden: Only ADMIN can delete" });
    }

    await prisma.todo.delete({ where: { id } });
    return res.status(204).end();
  }

  return res.status(405).end();
}
