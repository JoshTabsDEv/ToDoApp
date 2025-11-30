import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';

interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [newTodo, setNewTodo] = useState({ title: '', description: '' });
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated' && !localStorage.getItem('adminToken')) {
      router.push('/login');
      return;
    }

    const token = localStorage.getItem('adminToken');
    if (token) {
      setAdminToken(token);
      checkAdminStatus(token);
    }

    fetchTodos();
  }, [status, router]);

  const checkAdminStatus = async (token: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setIsAdmin(data.user.role === 'admin');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const headers: HeadersInit = {};

      // For admin JWT token
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      // For Google OAuth, NextAuth handles session via cookies

      const response = await fetch('/api/todos', { 
        headers,
        credentials: 'include' // Include cookies for NextAuth session
      });
      if (response.ok) {
        const data = await response.json();
        setTodos(data.todos);
      } else if (response.status === 401) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) {
      alert('Please login as admin to create todos');
      return;
    }

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        credentials: 'include',
        body: JSON.stringify(newTodo),
      });

      if (response.ok) {
        setNewTodo({ title: '', description: '' });
        fetchTodos();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create todo');
      }
    } catch (error) {
      console.error('Error creating todo:', error);
      alert('An error occurred while creating the todo');
    }
  };

  const handleUpdateTodo = async (todo: Todo) => {
    if (!adminToken) return;

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          title: todo.title,
          description: todo.description,
          completed: todo.completed,
        }),
      });

      if (response.ok) {
        setEditingTodo(null);
        fetchTodos();
      }
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDeleteTodo = async (id: number) => {
    if (!adminToken || !confirm('Are you sure you want to delete this todo?')) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
        credentials: 'include',
      });

      if (response.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const handleLogout = () => {
    if (adminToken) {
      localStorage.removeItem('adminToken');
      router.push('/login');
    } else if (session) {
      signOut({ callbackUrl: '/login' });
    }
  };

  if (loading && todos.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Todo App</title>
      </Head>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <h1 className="text-xl font-bold">Todo App</h1>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {isAdmin ? 'Admin' : session?.user?.email || 'Viewer'}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isAdmin && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4">Create New Todo</h2>
              <form onSubmit={handleCreateTodo} className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Title"
                    value={newTodo.title}
                    onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <textarea
                    placeholder="Description (optional)"
                    value={newTodo.description}
                    onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Create Todo
                </button>
              </form>
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Todos</h2>
            {todos.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                No todos yet
              </div>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className="bg-white rounded-lg shadow-md p-6"
                >
                  {editingTodo?.id === todo.id && isAdmin ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editingTodo.title}
                        onChange={(e) =>
                          setEditingTodo({ ...editingTodo, title: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                      <textarea
                        value={editingTodo.description || ''}
                        onChange={(e) =>
                          setEditingTodo({ ...editingTodo, description: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        rows={3}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingTodo.completed}
                          onChange={(e) =>
                            setEditingTodo({ ...editingTodo, completed: e.target.checked })
                          }
                        />
                        <label>Completed</label>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateTodo(editingTodo)}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingTodo(null)}
                          className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3
                            className={`text-lg font-semibold ${
                              todo.completed ? 'line-through text-gray-500' : ''
                            }`}
                          >
                            {todo.title}
                          </h3>
                          {todo.description && (
                            <p className="text-gray-600 mt-2">{todo.description}</p>
                          )}
                          <p className="text-sm text-gray-400 mt-2">
                            {new Date(todo.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        {isAdmin && (
                          <div className="flex gap-2 ml-4">
                            <button
                              onClick={() => setEditingTodo(todo)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTodo(todo.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </>
  );
}

