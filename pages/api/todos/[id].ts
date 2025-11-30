import type { NextApiRequest, NextApiResponse } from 'next';
import pool from '@/lib/db';
import { requireAuth, requireAdmin } from '@/lib/middleware';
import type { AuthenticatedRequest } from '@/lib/middleware';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const [todos] = await pool.execute(
        'SELECT * FROM todos WHERE id = ?',
        [id]
      ) as any[];

      if (todos.length === 0) {
        return res.status(404).json({ error: 'Todo not found' });
      }

      res.status(200).json({ todo: todos[0] });
    } catch (error) {
      console.error('Error fetching todo:', error);
      res.status(500).json({ error: 'Failed to fetch todo' });
    }
  } else if (req.method === 'PUT') {
    // Only admin can update todos
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { title, description, completed } = req.body;

    try {
      await pool.execute(
        'UPDATE todos SET title = ?, description = ?, completed = ? WHERE id = ?',
        [title, description || null, completed || false, id]
      );

      const [todos] = await pool.execute(
        'SELECT * FROM todos WHERE id = ?',
        [id]
      ) as any[];

      res.status(200).json({ todo: todos[0] });
    } catch (error) {
      console.error('Error updating todo:', error);
      res.status(500).json({ error: 'Failed to update todo' });
    }
  } else if (req.method === 'DELETE') {
    // Only admin can delete todos
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    try {
      await pool.execute('DELETE FROM todos WHERE id = ?', [id]);
      res.status(200).json({ message: 'Todo deleted successfully' });
    } catch (error) {
      console.error('Error deleting todo:', error);
      res.status(500).json({ error: 'Failed to delete todo' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

export default requireAuth(handler);

