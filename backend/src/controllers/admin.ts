import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../services/db';
import { AuthRequest } from '../middleware/auth';
import { validatePassword } from './auth';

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

// User Management
export async function getUsers(req: AuthRequest, res: Response) {
  try {
    const users = await prisma.user.findMany({
      include: {
        client: true,
        trainer: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ message: 'Foydalanuvchilarni yuklashda xatolik' });
  }
}

export async function createUser(req: AuthRequest, res: Response) {
  try {
    const { fullName, email, phone, password, role, dateOfBirth, gender } = req.body;
    if (!fullName || !email || !phone || !password || !role) {
      return res.status(400).json({ message: 'Barcha majburiy maydonlarni to\'ldiring' });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Email yoki Telefon band' });
    }

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      return res.status(400).json({ message: pwdCheck.message });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        passwordHash,
        role,
        dateOfBirth,
        gender,
      },
    });

    if (role === 'client') {
      await prisma.client.create({ data: { userId: user.id } });
    } else if (role === 'trainer') {
      await prisma.trainer.create({ data: { userId: user.id } });
    }

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'USER_CREATED_BY_ADMIN', 'users', `Yangi foydalanuvchi yaratildi: ${user.fullName} (${user.role})`, req.ip || '');

    return res.status(201).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ message: 'Foydalanuvchi yaratishda xatolik' });
  }
}

export async function updateUser(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { fullName, email, phone, role, isActive, dateOfBirth, gender } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        fullName,
        email,
        phone,
        role,
        isActive,
        dateOfBirth,
        gender,
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'USER_UPDATED_BY_ADMIN', 'users', `Foydalanuvchi ma'lumotlari yangilandi: ${user.fullName} (ID: ${user.id})`, req.ip || '');

    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ message: 'Foydalanuvchini yangilashda xatolik' });
  }
}

export async function deleteUser(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    // GDPR compliant deleting (Cascade deletes associated data)
    const user = await prisma.user.delete({
      where: { id },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'USER_DELETED_BY_ADMIN', 'users', `Foydalanuvchi butunlay o'chirildi (GDPR): ${user.fullName} (${user.email})`, req.ip || '');

    return res.json({ success: true, message: 'Foydalanuvchi va uning barcha ma\'lumotlari o\'chirildi (GDPR)' });
  } catch (error) {
    return res.status(500).json({ message: 'Foydalanuvchini o\'chirishda xatolik' });
  }
}

export async function getUserActivity(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // user id
    const user = await prisma.user.findUnique({
      where: { id },
      include: { client: { include: { activityLogs: true } } },
    });

    if (!user || !user.client) {
      return res.status(404).json({ message: 'Mijoz topilmadi' });
    }

    return res.json({ success: true, data: user.client.activityLogs });
  } catch (error) {
    return res.status(500).json({ message: 'Faollik tarixini yuklashda xatolik' });
  }
}

// Trainers Management
export async function getTrainers(req: AuthRequest, res: Response) {
  try {
    const trainers = await prisma.trainer.findMany({
      include: { user: true },
    });
    return res.json({ success: true, data: trainers });
  } catch (error) {
    return res.status(500).json({ message: 'Murabbiylarni yuklashda xatolik' });
  }
}

export async function createTrainer(req: AuthRequest, res: Response) {
  try {
    const { fullName, email, phone, password, specialization, experienceYears, education, certifications, pricePerHour } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Email yoki telefon raqami band' });
    }

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      return res.status(400).json({ message: pwdCheck.message });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        passwordHash,
        role: 'trainer',
      },
    });

    const trainer = await prisma.trainer.create({
      data: {
        userId: user.id,
        specialization,
        experienceYears: Number(experienceYears) || 0,
        education,
        certifications,
        pricePerHour: Number(pricePerHour) || 0,
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'TRAINER_CREATED_BY_ADMIN', 'trainers', `Murabbiy yaratildi: ${user.fullName} (ID: ${user.id})`, req.ip || '');

    return res.status(201).json({ success: true, data: { ...trainer, user } });
  } catch (error) {
    return res.status(500).json({ message: 'Murabbiy yaratishda xatolik' });
  }
}

export async function updateTrainer(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // trainer id
    const { specialization, experienceYears, education, certifications, rating, pricePerHour, isAvailable } = req.body;

    const trainer = await prisma.trainer.update({
      where: { id },
      data: {
        specialization,
        experienceYears: Number(experienceYears),
        education,
        certifications,
        rating: Number(rating),
        pricePerHour: Number(pricePerHour),
        isAvailable,
      },
      include: { user: true }
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'TRAINER_UPDATED_BY_ADMIN', 'trainers', `Murabbiy profili tahrirlandi: ${trainer.user?.fullName} (Trainer ID: ${trainer.id})`, req.ip || '');

    return res.json({ success: true, data: trainer });
  } catch (error) {
    return res.status(500).json({ message: 'Murabbiyni yangilashda xatolik' });
  }
}

// Memberships Management
export async function getMemberships(req: AuthRequest, res: Response) {
  try {
    const memberships = await prisma.membership.findMany();
    const parsed = memberships.map(m => ({
      ...m,
      features: JSON.parse(m.features || '[]'),
    }));
    return res.json({ success: true, data: parsed });
  } catch (error) {
    return res.status(500).json({ message: 'Abonementlarni yuklashda xatolik' });
  }
}

export async function createMembership(req: AuthRequest, res: Response) {
  try {
    const { name, description, durationDays, price, features } = req.body;
    if (!name || !durationDays || !price) {
      return res.status(400).json({ message: 'Majburiy maydonlar to\'ldirilmagan' });
    }

    const membership = await prisma.membership.create({
      data: {
        name,
        description,
        durationDays: Number(durationDays),
        price: Number(price),
        features: Array.isArray(features) ? JSON.stringify(features) : JSON.stringify([]),
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'MEMBERSHIP_CREATED', 'memberships', `Yangi abonement yaratildi: ${membership.name} (${membership.price} UZS)`, req.ip || '');

    return res.status(201).json({ success: true, data: membership });
  } catch (error) {
    return res.status(500).json({ message: 'Abonement yaratishda xatolik' });
  }
}

export async function updateMembership(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { name, description, durationDays, price, features, isActive } = req.body;

    const membership = await prisma.membership.update({
      where: { id },
      data: {
        name,
        description,
        durationDays: durationDays ? Number(durationDays) : undefined,
        price: price ? Number(price) : undefined,
        features: features ? (Array.isArray(features) ? JSON.stringify(features) : JSON.stringify([])) : undefined,
        isActive,
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'MEMBERSHIP_UPDATED', 'memberships', `Abonement yangilandi: ${membership.name} (Active: ${membership.isActive})`, req.ip || '');

    return res.json({ success: true, data: membership });
  } catch (error) {
    return res.status(500).json({ message: 'Abonementni yangilashda xatolik' });
  }
}

// Payments & Stats
export async function getPayments(req: AuthRequest, res: Response) {
  try {
    const payments = await prisma.payment.findMany({
      include: { client: { include: { user: true } } },
      orderBy: { paymentDate: 'desc' },
    });
    return res.json({ success: true, data: payments });
  } catch (error) {
    return res.status(500).json({ message: 'To\'lovlarni yuklashda xatolik' });
  }
}

export async function getPaymentStats(req: AuthRequest, res: Response) {
  try {
    const payments = await prisma.payment.findMany({
      where: { status: 'successful' },
    });
    const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
    return res.json({
      success: true,
      data: {
        totalRevenue,
        paymentCount: payments.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'To\'lov statistikasini olishda xatolik' });
  }
}

export async function getDashboardStats(req: AuthRequest, res: Response) {
  try {
    const clientCount = await prisma.client.count();
    const trainerCount = await prisma.trainer.count();
    const activeMembershipCount = await prisma.clientMembership.count({
      where: { status: 'active' },
    });

    const successfulPayments = await prisma.payment.findMany({
      where: { status: 'successful' },
    });

    const totalRevenue = successfulPayments.reduce((acc, p) => acc + p.amount, 0);

    // Grouping by monthly/weekly/daily revenue for visual charts
    return res.json({
      success: true,
      data: {
        totalClients: clientCount,
        totalTrainers: trainerCount,
        activeMemberships: activeMembershipCount,
        totalRevenue,
        dailyRevenue: totalRevenue * 0.05, // mock for charts
        weeklyRevenue: totalRevenue * 0.3,  // mock for charts
        monthlyRevenue: totalRevenue,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Dashboard statistikasini yuklashda xatolik' });
  }
}

// Reports
export async function getReports(req: AuthRequest, res: Response) {
  try {
    // Return list of reports. In a simple SQLite db, we can generate dynamic reports on the fly
    const reports = [
      { id: '1', title: 'Mijozlar hisoboti', type: 'clients', createdAt: new Date() },
      { id: '2', title: 'To\'lovlar balansi', type: 'payments', createdAt: new Date() },
      { id: '3', title: 'Mashg\'ulotlar jadvali', type: 'workouts', createdAt: new Date() },
    ];
    return res.json({ success: true, data: reports });
  } catch (error) {
    return res.status(500).json({ message: 'Hisobotlarni yuklashda xatolik' });
  }
}

export async function generateReport(req: AuthRequest, res: Response) {
  try {
    const { type } = req.body;
    let reportData = {};

    if (type === 'clients') {
      reportData = await prisma.client.findMany({ include: { user: true } });
    } else if (type === 'payments') {
      reportData = await prisma.payment.findMany({ include: { client: { include: { user: true } } } });
    } else {
      reportData = await prisma.workout.findMany({ include: { client: { include: { user: true } }, trainer: { include: { user: true } } } });
    }

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'REPORT_GENERATED_BY_ADMIN', 'reports', `Admin tizim hisobotini yaratdi. Turi: ${type}`, req.ip || '');

    return res.json({
      success: true,
      message: 'Hisobot muvaffaqiyatli yaratildi',
      data: reportData,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Hisobot yaratishda xatolik' });
  }
}

// Groups Management
export async function getGroups(req: AuthRequest, res: Response) {
  try {
    const groups = await prisma.group.findMany({
      include: {
        trainer: { include: { user: true } },
        clients: { include: { user: true } },
      },
    });
    return res.json({ success: true, data: groups });
  } catch (error) {
    return res.status(500).json({ message: 'Guruhlarni yuklashda xatolik' });
  }
}

export async function createGroup(req: AuthRequest, res: Response) {
  try {
    const { name, schedule, trainerId, clientIds } = req.body;
    if (!name || !schedule || !trainerId) {
      return res.status(400).json({ message: 'Barcha majburiy maydonlarni to\'ldiring' });
    }

    const group = await prisma.group.create({
      data: {
        name,
        schedule,
        trainerId,
        clients: {
          connect: Array.isArray(clientIds) ? clientIds.map((id: string) => ({ id })) : [],
        },
      },
      include: {
        trainer: { include: { user: true } },
        clients: { include: { user: true } },
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'GROUP_CREATED', 'groups', `Yangi guruh yaratildi: ${group.name} (Murabbiy ID: ${group.trainerId})`, req.ip || '');

    return res.status(201).json({ success: true, data: group });
  } catch (error) {
    console.error('Create group error:', error);
    return res.status(500).json({ message: 'Guruh yaratishda xatolik yuz berdi' });
  }
}

export async function updateGroup(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { name, schedule, trainerId, clientIds } = req.body;

    const group = await prisma.group.update({
      where: { id },
      data: {
        name,
        schedule,
        trainerId,
        clients: {
          set: Array.isArray(clientIds) ? clientIds.map((id: string) => ({ id })) : [],
        },
      },
      include: {
        trainer: { include: { user: true } },
        clients: { include: { user: true } },
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'GROUP_UPDATED', 'groups', `Guruh ma'lumotlari yangilandi: ${group.name} (Trainer: ${group.trainer?.user?.fullName})`, req.ip || '');

    return res.json({ success: true, data: group });
  } catch (error) {
    console.error('Update group error:', error);
    return res.status(500).json({ message: 'Guruhni tahrirlashda xatolik' });
  }
}

export async function deleteGroup(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const group = await prisma.group.delete({
      where: { id },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'GROUP_DELETED', 'groups', `Guruh o'chirildi: ${group.name}`, req.ip || '');

    return res.json({ success: true, message: 'Guruh muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    return res.status(500).json({ message: 'Guruhni o\'chirishda xatolik' });
  }
}

// Expenses Management
export async function getExpenses(req: AuthRequest, res: Response) {
  try {
    const expenses = await prisma.expense.findMany({
      orderBy: { expenseDate: 'desc' },
    });
    return res.json({ success: true, data: expenses });
  } catch (error) {
    return res.status(500).json({ message: 'Chiqimlarni yuklashda xatolik yuz berdi' });
  }
}

export async function createExpense(req: AuthRequest, res: Response) {
  try {
    const { amount, category, description, expenseDate } = req.body;
    if (!amount || !category) {
      return res.status(400).json({ message: 'Summa va kategoriya kiritilishi shart' });
    }

    const expense = await prisma.expense.create({
      data: {
        amount: Number(amount),
        category,
        description,
        expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
      },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'EXPENSE_CREATED', 'expenses', `Yangi chiqim kiritildi: ${expense.category} - ${expense.amount} UZS`, req.ip || '');

    return res.status(201).json({ success: true, data: expense });
  } catch (error) {
    console.error('Create expense error:', error);
    return res.status(500).json({ message: 'Chiqim yaratishda xatolik yuz berdi' });
  }
}

export async function deleteExpense(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const expense = await prisma.expense.delete({
      where: { id },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'EXPENSE_DELETED', 'expenses', `Chiqim o'chirildi: ${expense.category} - ${expense.amount} UZS`, req.ip || '');

    return res.json({ success: true, message: 'Chiqim muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    return res.status(500).json({ message: 'Chiqimni o\'chirishda xatolik' });
  }
}

// Client detailed inspection for Admin
export async function getAdminClientById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // client ID
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        user: true,
        memberships: { include: { membership: true } },
        workouts: { 
          include: { trainer: { include: { user: true } } },
          orderBy: { scheduledDate: 'desc' } 
        },
        foodLogs: { orderBy: { trackingDate: 'desc' }, take: 15 },
        activityLogs: { orderBy: { activityDate: 'desc' }, take: 15 },
        groups: true,
      },
    });

    if (!client) {
      return res.status(404).json({ message: 'Mijoz topilmadi' });
    }

    return res.json({ success: true, data: client });
  } catch (error) {
    console.error('getAdminClientById error:', error);
    return res.status(500).json({ message: 'Mijoz ma\'lumotlarini yuklashda xatolik yuz berdi' });
  }
}

// Trainer detailed inspection for Admin
export async function getAdminTrainerById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // trainer ID
    const trainer = await prisma.trainer.findUnique({
      where: { id },
      include: {
        user: true,
        groups: { 
          include: { clients: { include: { user: true } } } 
        },
        workouts: {
          include: { client: { include: { user: true } } },
          orderBy: { scheduledDate: 'desc' }
        }
      }
    });

    if (!trainer) {
      return res.status(404).json({ message: 'Murabbiy topilmadi' });
    }

    return res.json({ success: true, data: trainer });
  } catch (error) {
    console.error('getAdminTrainerById error:', error);
    return res.status(500).json({ message: 'Murabbiy ma\'lumotlarini yuklashda xatolik yuz berdi' });
  }
}

// Helpers for clean ASCII in PDF
function cleanAscii(str: string): string {
  if (!str) return '';
  return str
    .replace(/[‘'’`ʼ]/g, "'")
    .replace(/[о‘o‘O‘]/g, "o")
    .replace(/[g‘g‘G‘]/g, "g")
    .replace(/[Ўў]/g, "U")
    .replace(/[Ққ]/g, "Q")
    .replace(/[Ҳҳ]/g, "H")
    .replace(/[Ғғ]/g, "G")
    .normalize("NFD")
    .replace(/[^\x00-\x7F]/g, ""); // Keep only printable ASCII
}

// Suppliers
export async function getSuppliers(req: AuthRequest, res: Response) {
  try {
    const suppliers = await prisma.supplier.findMany({
      orderBy: { name: 'asc' },
    });
    return res.json({ success: true, data: suppliers });
  } catch (error) {
    console.error('getSuppliers error:', error);
    return res.status(500).json({ message: 'Taminotchilarni yuklashda xatolik yuz berdi' });
  }
}

export async function createSupplier(req: AuthRequest, res: Response) {
  try {
    const { name, contactPerson, email, phone, address } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Taminotchi nomi kiritilishi shart' });
    }

    const supplier = await prisma.supplier.create({
      data: { name, contactPerson, email, phone, address },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'SUPPLIER_CREATED', 'suppliers', `Yangi taminotchi yaratildi: ${supplier.name}`, req.ip || '');

    return res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    console.error('createSupplier error:', error);
    return res.status(500).json({ message: 'Taminotchi yaratishda xatolik yuz berdi' });
  }
}

export async function updateSupplier(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { name, contactPerson, email, phone, address, isActive } = req.body;

    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, contactPerson, email, phone, address, isActive },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'SUPPLIER_UPDATED', 'suppliers', `Taminotchi yangilandi: ${supplier.name} (Active: ${supplier.isActive})`, req.ip || '');

    return res.json({ success: true, data: supplier });
  } catch (error) {
    console.error('updateSupplier error:', error);
    return res.status(500).json({ message: 'Taminotchini yangilashda xatolik yuz berdi' });
  }
}

export async function deleteSupplier(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const supplier = await prisma.supplier.delete({
      where: { id },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'SUPPLIER_DELETED', 'suppliers', `Taminotchi o'chirildi: ${supplier.name}`, req.ip || '');

    return res.json({ success: true, message: 'Taminotchi muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    console.error('deleteSupplier error:', error);
    return res.status(500).json({ message: 'Taminotchini o\'chirishda xatolik yuz berdi' });
  }
}

// Contracts
export async function getContracts(req: AuthRequest, res: Response) {
  try {
    const contracts = await prisma.contract.findMany({
      include: { supplier: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: contracts });
  } catch (error) {
    console.error('getContracts error:', error);
    return res.status(500).json({ message: 'Shartnomalarni yuklashda xatolik yuz berdi' });
  }
}

export async function createContract(req: AuthRequest, res: Response) {
  try {
    const { supplierId, title, contractNumber, amount, startDate, endDate, status, details } = req.body;
    if (!supplierId || !title || !contractNumber || !startDate || !endDate || status === undefined) {
      return res.status(400).json({ message: 'Barcha majburiy maydonlarni to\'ldiring' });
    }

    const contract = await prisma.contract.create({
      data: {
        supplierId,
        title,
        contractNumber,
        amount: Number(amount) || 0,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
        details,
      },
      include: { supplier: true },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'CONTRACT_CREATED', 'contracts', `Yangi shartnoma yaratildi: ${contract.contractNumber} (${contract.title})`, req.ip || '');

    return res.status(201).json({ success: true, data: contract });
  } catch (error) {
    console.error('createContract error:', error);
    return res.status(500).json({ message: 'Shartnoma yaratishda xatolik yuz berdi' });
  }
}

export async function updateContract(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { title, contractNumber, amount, startDate, endDate, status, details } = req.body;

    const contract = await prisma.contract.update({
      where: { id },
      data: {
        title,
        contractNumber,
        amount: amount !== undefined ? Number(amount) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
        details,
      },
      include: { supplier: true },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'CONTRACT_UPDATED', 'contracts', `Shartnoma yangilandi: ${contract.contractNumber} (${contract.title})`, req.ip || '');

    return res.json({ success: true, data: contract });
  } catch (error) {
    console.error('updateContract error:', error);
    return res.status(500).json({ message: 'Shartnomani yangilashda xatolik yuz berdi' });
  }
}

export async function deleteContract(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const contract = await prisma.contract.delete({
      where: { id },
    });

    const adminId = req.user?.id || 'unknown';
    await logAudit(adminId, 'CONTRACT_DELETED', 'contracts', `Shartnoma o'chirildi: ${contract.contractNumber}`, req.ip || '');

    return res.json({ success: true, message: 'Shartnoma muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    console.error('deleteContract error:', error);
    return res.status(500).json({ message: 'Shartnomani o\'chirishda xatolik yuz berdi' });
  }
}

// Download Contract PDF
export async function downloadContractPdf(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: { supplier: true },
    });

    if (!contract) {
      return res.status(404).json({ message: 'Shartnoma topilmadi' });
    }

    const supplier = contract.supplier;

    const pdfTitle = cleanAscii(contract.title);
    const pdfNum = cleanAscii(contract.contractNumber);
    const pdfSupName = cleanAscii(supplier.name);
    const pdfPerson = cleanAscii(supplier.contactPerson || '');
    const pdfPhone = cleanAscii(supplier.phone || '');
    const pdfEmail = cleanAscii(supplier.email || '');
    const pdfAddress = cleanAscii(supplier.address || '');
    const pdfDetails = cleanAscii(contract.details || '');
    const pdfAmount = (contract.amount || 0).toLocaleString();

    // Generate PDF manually using compliant basic PDF formatting
    const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.275 841.89] /Contents 4 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> >>
endobj
4 0 obj
<< /Length 800 >>
stream
BT
/F1 18 Tf
50 800 Td
(GYM MASTER - CONTRACT AGREEMENT) Tj
/F1 12 Tf
0 -40 Td
(Contract Number: ${pdfNum}) Tj
0 -20 Td
(Title: ${pdfTitle}) Tj
0 -20 Td
(Supplier: ${pdfSupName}) Tj
0 -20 Td
(Contact Person: ${pdfPerson}) Tj
0 -20 Td
(Phone: ${pdfPhone}) Tj
0 -20 Td
(Email: ${pdfEmail}) Tj
0 -20 Td
(Address: ${pdfAddress}) Tj
0 -30 Td
(Duration: ${new Date(contract.startDate).toLocaleDateString()} - ${new Date(contract.endDate).toLocaleDateString()}) Tj
0 -20 Td
(Amount: ${pdfAmount} UZS) Tj
0 -20 Td
(Status: ${contract.status.toUpperCase()}) Tj
0 -40 Td
(Details:) Tj
0 -20 Td
(${pdfDetails ? pdfDetails.substring(0, 60) : 'Not specified'}) Tj
0 -20 Td
(${pdfDetails && pdfDetails.length > 60 ? pdfDetails.substring(60, 120) : ''}) Tj
0 -20 Td
(${pdfDetails && pdfDetails.length > 120 ? pdfDetails.substring(120, 180) : ''}) Tj
0 -40 Td
(Signatures:) Tj
0 -25 Td
(GYM Master Director: _________________   Supplier Representative: _________________) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000121 00000 n 
0000000300 00000 n 
trailer
<< /Size 5 /Root 1 0 R >>
startxref
1100
%%EOF`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="shartnoma_${contract.contractNumber}.pdf"`);
    return res.send(Buffer.from(pdfContent, 'utf-8'));
  } catch (error) {
    console.error('downloadContractPdf error:', error);
    return res.status(500).json({ message: 'PDF yuklab olishda xatolik yuz berdi' });
  }
}

