import type { NextApiRequest, NextApiResponse } from 'next';
import pool from '@/lib/db';
import { requireAuth } from '@/lib/middleware';
import type { AuthenticatedRequest } from '@/lib/middleware';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const [todos] = await pool.execute(
        'SELECT * FROM todos ORDER BY created_at DESC'
      ) as any[];

      res.status(200).json({ todos });
    } catch (error) {
      console.error('Error fetching todos:', error);
      res.status(500).json({ error: 'Failed to fetch todos' });
    }
  } else if (req.method === 'POST') {
    // Only admin can create todos
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    try {
      const [result] = await pool.execute(
        'INSERT INTO todos (title, description) VALUES (?, ?)',
        [title, description || null]
      ) as any;

      const [todos] = await pool.execute(
        'SELECT * FROM todos WHERE id = ?',
        [result.insertId]
      ) as any[];

      res.status(201).json({ todo: todos[0] });
    } catch (error) {
      console.error('Error creating todo:', error);
      res.status(500).json({ error: 'Failed to create todo' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

export default requireAuth(handler);

