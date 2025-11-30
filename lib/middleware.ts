import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { verifyToken } from './auth';

export interface AuthenticatedRequest extends NextApiRequest {
  user?: {
    id: number;
    username: string;
    role: 'admin' | 'viewer';
  };
}

export function requireAuth(
  handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void> | void
) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    // Check for JWT token (admin login)
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      const user = verifyToken(token);
      if (user) {
        req.user = user;
        return handler(req, res);
      }
    }

    // Check for NextAuth session (Google OAuth)
    const session = await getServerSession(req, res, authOptions);
    if (session?.user) {
      req.user = {
        id: 0, // Google users don't have DB id
        username: session.user.email || 'viewer',
        role: 'viewer',
      };
      return handler(req, res);
    }

    return res.status(401).json({ error: 'Authentication required' });
  };
}

export function requireAdmin(
  handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void> | void
) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    // Only JWT tokens can be admin (not Google OAuth)
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = verifyToken(token);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    req.user = user;
    return handler(req, res);
  };
}

