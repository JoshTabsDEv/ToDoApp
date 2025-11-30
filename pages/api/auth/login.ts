import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyAdmin, generateToken } from '@/lib/auth';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = await verifyAdmin(username, password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user);

  res.status(200).json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
    },
  });
}

