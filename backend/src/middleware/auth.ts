import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-gym-master-key-2026';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: ['*'],
  trainer: ['view_clients', 'create_workouts', 'view_statistics'],
  client: ['view_profile', 'update_profile', 'view_workouts', 'track_food']
};

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token talab qilinadi' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Yaroqsiz yoki muddati o\'tgan token' });
    }
    req.user = decoded as { id: string; email: string; role: string };
    next();
  });
}

export function requirePermission(permission: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Avtorizatsiyadan o\'ting' });
    }

    const { role } = req.user;
    const permissions = ROLE_PERMISSIONS[role] || [];

    if (permissions.includes('*') || permissions.includes(permission)) {
      return next();
    }

    return res.status(403).json({ message: 'Sizda bu amalni bajarish huquqi yo\'q' });
  };
}
