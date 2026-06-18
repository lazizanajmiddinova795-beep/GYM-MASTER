import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../services/db';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-gym-master-key-2026';
const JWT_EXPIRATION = '1h'; // 1 hour
const REFRESH_JWT_EXPIRATION = '7d'; // 7 days

// Helper for security logs
async function logAudit(userId: string, action: string, resource: string, details: string, ip: string) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        details,
        ipAddress: ip || 'unknown',
      },
    });
  } catch (err) {
    console.error('Audit logging failed:', err);
  }
}

// Password Policy Checker
export function validatePassword(password: string): { valid: boolean; message: string } {
  if (password.length < 8) {
    return { valid: false, message: 'Parol kamida 8 ta belgidan iborat bo\'lishi kerak' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Parolda kamida bitta katta harf bo\'lishi kerak' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Parolda kamida bitta kichik harf bo\'lishi kerak' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Parolda kamida bitta raqam bo\'lishi kerak' };
  }
  return { valid: true, message: 'Parol talablarga javob beradi' };
}

export async function register(req: Request, res: Response) {
  try {
    const { fullName, email, phone, password, role, dateOfBirth, gender } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'Barcha majburiy maydonlarni to\'ldiring' });
    }

    // Role check
    const userRole = role || 'client';
    if (!['admin', 'trainer', 'client'].includes(userRole)) {
      return res.status(400).json({ message: 'Noto\'g\'ri rol tanlandi' });
    }

    // Email / phone duplicate check
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email yoki Telefon raqami tizimda mavjud' });
    }

    // Validate password policy
    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      return res.status(400).json({ message: pwdCheck.message });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create User
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        passwordHash,
        role: userRole,
        dateOfBirth,
        gender,
      },
    });

    // Create sub-tables based on roles
    if (userRole === 'client') {
      await prisma.client.create({
        data: {
          userId: user.id,
          goal: 'Umumiy fitnes',
        },
      });
    } else if (userRole === 'trainer') {
      await prisma.trainer.create({
        data: {
          userId: user.id,
          specialization: 'Fitnes murabbiyi',
          experienceYears: 0,
        },
      });
    }

    await logAudit(user.id, 'USER_REGISTERED', 'users', 'Yangi foydalanuvchi ro\'yxatdan o\'tdi', req.ip || '');

    return res.status(201).json({
      success: true,
      message: 'Foydalanuvchi muvaffaqiyatli ro\'yxatdan o\'tdi',
      userId: user.id,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Tizim xatoligi yuz berdi' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email va parol kiritilishi shart' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        client: true,
        trainer: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    const refreshToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: REFRESH_JWT_EXPIRATION }
    );

    await logAudit(user.id, 'USER_LOGIN', 'users', 'Muvaffaqiyatli tizimga kirish', req.ip || '');

    // Get specific profile ID
    let profileId = null;
    if (user.role === 'client' && user.client) {
      profileId = user.client.id;
    } else if (user.role === 'trainer' && user.trainer) {
      profileId = user.trainer.id;
    }

    return res.json({
      success: true,
      token,
      refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profileId,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Tizim xatoligi yuz berdi' });
  }
}

export async function logout(req: Request, res: Response) {
  // Client handles clearing token, backend logs the logout event
  return res.json({ success: true, message: 'Tizimdan chiqildi' });
}

export async function refreshToken(req: Request, res: Response) {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Refresh token taqdim etilishi kerak' });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ message: 'Yaroqsiz refresh token' });
      }

      const user = decoded as { id: string; email: string; role: string };
      const newToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION }
      );

      return res.json({ success: true, token: newToken });
    });
  } catch (error) {
    return res.status(500).json({ message: 'Tizim xatoligi yuz berdi' });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  // Simple mock implementation for demo
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email kiritilishi shart' });
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
  }
  return res.json({
    success: true,
    message: 'Parolni tiklash havolasi elektron pochtangizga yuborildi (Mock)',
  });
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Email va yangi parol kiritilishi shart' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    }

    const pwdCheck = validatePassword(newPassword);
    if (!pwdCheck.valid) {
      return res.status(400).json({ message: pwdCheck.message });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email },
      data: { passwordHash },
    });

    await logAudit(user.id, 'USER_PASSWORD_RESET', 'users', 'Parol muvaffaqiyatli yangilandi', req.ip || '');

    return res.json({ success: true, message: 'Parol muvaffaqiyatli o\'zgartirildi' });
  } catch (error) {
    return res.status(500).json({ message: 'Tizim xatoligi yuz berdi' });
  }
}
