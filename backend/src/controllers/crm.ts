import { Response } from 'express';
import prisma from '../services/db';
import { AuthRequest } from '../middleware/auth';

// ----------------------------------------------------
// 1. LEAD MANAGEMENT (Admin only)
// ----------------------------------------------------

export async function getLeads(req: AuthRequest, res: Response) {
  try {
    const { role, id: userId } = req.user!;
    let leads;
    if (role === 'admin') {
      leads = await prisma.lead.findMany({
        orderBy: { createdAt: 'desc' },
      });
    } else if (role === 'trainer') {
      const trainer = await prisma.trainer.findUnique({
        where: { userId }
      });
      if (!trainer) {
        return res.status(404).json({ message: 'Murabbiy topilmadi' });
      }
      leads = await prisma.lead.findMany({
        where: { assignedTo: trainer.id },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      const client = await prisma.client.findUnique({
        where: { userId },
        include: { user: true }
      });
      if (!client) {
        return res.status(404).json({ message: 'Mijoz topilmadi' });
      }
      leads = await prisma.lead.findMany({
        where: { phone: client.user.phone },
        orderBy: { createdAt: 'desc' },
      });
    }
    return res.json({ success: true, data: leads });
  } catch (error) {
    return res.status(500).json({ message: 'Lidlarni olishda xatolik yuz berdi' });
  }
}

export async function createLead(req: AuthRequest, res: Response) {
  try {
    const { fullName, phone, email, source, status, notes, assignedTo } = req.body;

    if (!fullName || !phone || !source || !status) {
      return res.status(400).json({ message: 'Ism, telefon, manba va status kiritilishi shart' });
    }

    const lead = await prisma.lead.create({
      data: {
        fullName,
        phone,
        email: email || null,
        source,
        status,
        notes: notes || null,
        assignedTo: assignedTo || null,
      },
    });

    return res.status(201).json({ success: true, data: lead });
  } catch (error) {
    return res.status(500).json({ message: 'Lid yaratishda xatolik yuz berdi' });
  }
}

export async function updateLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { fullName, phone, email, source, status, notes, assignedTo } = req.body;

    const lead = await prisma.lead.update({
      where: { id },
      data: {
        fullName,
        phone,
        email,
        source,
        status,
        notes,
        assignedTo,
      },
    });

    return res.json({ success: true, data: lead });
  } catch (error) {
    return res.status(500).json({ message: 'Lidni yangilashda xatolik yuz berdi' });
  }
}

export async function deleteLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    await prisma.lead.delete({
      where: { id },
    });
    return res.json({ success: true, message: "Lid muvaffaqiyatli o'chirildi" });
  } catch (error) {
    return res.status(500).json({ message: "Lidni o'chirishda xatolik yuz berdi" });
  }
}

// ----------------------------------------------------
// 2. NOTIFICATIONS (Shared / Admin)
// ----------------------------------------------------

export async function getNotifications(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: notifications });
  } catch (error) {
    return res.status(500).json({ message: 'Bildirishnomalarni olishda xatolik' });
  }
}

export async function markNotificationRead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    // Verify ownership
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return res.status(404).json({ message: 'Bildirishnoma topilmadi' });
    }

    if (notification.userId !== userId) {
      return res.status(403).json({ message: "Sizda bu amalni bajarish ruxsati yo'q" });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ message: 'Bildirishnomani o\'qilgan deb belgilashda xatolik' });
  }
}

export async function sendBroadcast(req: AuthRequest, res: Response) {
  try {
    const { title, message, type } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'Mavzu va xabar kiritilishi shart' });
    }

    // Get all users in the system
    const users = await prisma.user.findMany({
      select: { id: true },
    });

    // Create notifications in bulk (or mapped insert)
    const notificationPromises = users.map((u) =>
      prisma.notification.create({
        data: {
          userId: u.id,
          title,
          message,
          type: type || 'system_announcement',
        },
      })
    );

    await Promise.all(notificationPromises);

    return res.status(201).json({ success: true, message: 'E\'lon barcha foydalanuvchilarga yuborildi' });
  } catch (error) {
    return res.status(500).json({ message: 'E\'lon yuborishda xatolik yuz berdi' });
  }
}

// ----------------------------------------------------
// 3. FEEDBACK SYSTEM (Client / Trainer / Admin)
// ----------------------------------------------------

export async function createFeedback(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    // Get client details
    const client = await prisma.client.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!client) {
      return res.status(404).json({ message: 'Mijoz topilmadi' });
    }

    const { trainerId, rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Baholash 1 va 5 oralig'ida bo'lishi shart" });
    }

    let trainerName = null;
    if (trainerId) {
      const trainer = await prisma.trainer.findUnique({
        where: { id: trainerId },
        include: { user: true },
      });
      if (trainer) {
        trainerName = trainer.user.fullName;
      }
    }

    const feedback = await prisma.feedback.create({
      data: {
        clientId: client.id,
        clientName: client.user.fullName,
        trainerId: trainerId || null,
        trainerName,
        rating: Number(rating),
        comment: comment || null,
      },
    });

    return res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    return res.status(500).json({ message: 'Fikr yuborishda xatolik yuz berdi' });
  }
}

export async function getFeedbacks(req: AuthRequest, res: Response) {
  try {
    const userRole = req.user?.role;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    if (userRole === 'admin') {
      // Admin sees everything
      const feedbacks = await prisma.feedback.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ success: true, data: feedbacks });
    } else if (userRole === 'trainer') {
      // Trainer sees feedbacks related to them
      const trainer = await prisma.trainer.findUnique({
        where: { userId },
      });

      if (!trainer) {
        return res.status(404).json({ message: 'Murabbiy topilmadi' });
      }

      const feedbacks = await prisma.feedback.findMany({
        where: { trainerId: trainer.id },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ success: true, data: feedbacks });
    }

    return res.status(403).json({ message: 'Sizda bu ma\'lumotlarni ko\'rish huquqi yo\'q' });
  } catch (error) {
    return res.status(500).json({ message: 'Fikr-mulohazalarni olishda xatolik yuz berdi' });
  }
}
