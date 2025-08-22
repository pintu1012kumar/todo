"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, clearToken } from "../../../lib/clientauth";
import { useAuth } from "../../../lib/useAuth";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  userId: string;
  role: "USER" | "ADMIN" | "SUPERADMIN";
  email: string;
}

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  userId: string;
  user?: { id: string; email: string; role: string };
}

export default function DashboardPage() {
  useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<DecodedToken | null>(null);
  const router = useRouter();

 
  useEffect(() => {
    const token = getToken();
    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);
        setCurrentUser(decoded);
      } catch {
        clearToken();
        router.replace("/login");
      }
    }
  }, [router]);

 
  const fetchTodos = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch("/api/todos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setTodos(await res.json());
      } else if (res.status === 401) {
        clearToken();
        router.replace("/login");
      }
    } finally {
      setLoading(false);
    }
  };

 
  const addTodo = async () => {
    const token = getToken();
    if (!token || !newTodo.trim()) return;

    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: newTodo.trim() }),
    });

    if (res.ok) {
      setNewTodo("");
      fetchTodos();
    }
  };

  const handleEdit = async (todo: Todo) => {
    const token = getToken();
    if (!token) return;

    const newTitle = prompt("Edit Todo Title:", todo.title);
    if (!newTitle) return;

    await fetch(`/api/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: newTitle }),
    });

    fetchTodos();
  };

  const handleDelete = async (id: string) => {
    const token = getToken();
    if (!token) return;
    if (!confirm("Delete this todo?")) return;

    await fetch(`/api/todos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchTodos();
  };

  const logout = () => {
    clearToken();
    router.replace("/login");
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  if (loading) return <p className="p-4 text-black">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-black">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      <div className="flex space-x-2 mb-4">
        <input
          type="text"
          placeholder="New Todo"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          className="border p-2 rounded w-full"
        />
        <button
          onClick={addTodo}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add
        </button>
      </div>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="p-3 bg-white rounded shadow flex justify-between items-center"
          >
            <div>
              <p>{todo.title}</p>
              {todo.user && (
                <p className="text-xs text-gray-400">
                  By: {todo.user.email} ({todo.user.role})
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <span className={`text-sm ${todo.completed ? "text-green-500" : "text-gray-400"}`}>
                {todo.completed ? "✔ Done" : "Pending"}
              </span>

 
              {currentUser && (
                <>
                  {(currentUser.role === "ADMIN" ||
                    currentUser.role === "SUPERADMIN" ||
                    (currentUser.role === "USER" && todo.userId === currentUser.userId)) && (
                    <button
                      onClick={() => handleEdit(todo)}
                      className="text-blue-500 text-sm"
                    >
                      Edit
                    </button>
                  )}
                  {currentUser.role === "ADMIN" && (
                    <button
                      onClick={() => handleDelete(todo.id)}
                      className="text-red-500 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}