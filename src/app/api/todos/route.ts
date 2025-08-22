// app/api/todos/route.ts
import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";
import { getUserFromRequest } from "../../../../lib/auth";
import { isAdminOrSuper } from "../../../../lib/middleware";

// ✅ GET /api/todos
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let todos;
  if (isAdminOrSuper(user)) {
    todos = await prisma.todo.findMany({
      include: { user: { select: { id: true, email: true, role: true } } },
      orderBy: { createdAt: "desc" },
    });
  } else {
    todos = await prisma.todo.findMany({
      where: { userId: user.id },
      include: { user: { select: { id: true, email: true, role: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  return NextResponse.json(todos, { status: 200 });
}

// ✅ POST /api/todos
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title } = body;

  if (!title || typeof title !== "string") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const todo = await prisma.todo.create({
    data: { title, userId: user.id },
  });

  return NextResponse.json(todo, { status: 201 });
}
