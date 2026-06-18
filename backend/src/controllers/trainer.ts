import { Response } from 'express';
import prisma from '../services/db';
import { AuthRequest } from '../middleware/auth';

// 1. Get assigned clients list
export async function getTrainerClients(req: AuthRequest, res: Response) {
  try {
    // Return all clients in the system so the trainer can view and choose them, 
    // including their primary user information and active memberships.
    const clients = await prisma.client.findMany({
      include: {
        user: true,
        memberships: {
          where: { status: 'active' },
          include: { membership: true },
        },
      },
    });
    return res.json({ success: true, data: clients });
  } catch (error) {
    return res.status(500).json({ message: 'Mijozlarni yuklashda xatolik yuz berdi' });
  }
}

// 2. Get detailed client by ID
export async function getTrainerClientById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // client ID
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        user: true,
        memberships: { include: { membership: true } },
        workouts: { orderBy: { scheduledDate: 'desc' } },
        foodLogs: { orderBy: { trackingDate: 'desc' }, take: 10 },
        activityLogs: { orderBy: { activityDate: 'desc' }, take: 10 },
      },
    });

    if (!client) {
      return res.status(404).json({ message: 'Mijoz topilmadi' });
    }

    return res.json({ success: true, data: client });
  } catch (error) {
    return res.status(500).json({ message: 'Mijoz ma\'lumotlarini yuklashda xatolik' });
  }
}

// 3. Create workout plan for a client
export async function createWorkout(req: AuthRequest, res: Response) {
  try {
    const { clientId, scheduledDate, durationMinutes, workoutType, exercises, notes } = req.body;
    const trainerUser = req.user;

    if (!clientId || !scheduledDate || !durationMinutes || !workoutType) {
      return res.status(400).json({ message: 'Barcha zarur maydonlarni kiritish shart' });
    }

    // Find trainer profile
    const trainer = await prisma.trainer.findUnique({
      where: { userId: trainerUser?.id },
    });

    if (!trainer) {
      return res.status(403).json({ message: 'Sizda murabbiy profili yo\'q' });
    }

    const workout = await prisma.workout.create({
      data: {
        clientId,
        trainerId: trainer.id,
        scheduledDate: new Date(scheduledDate),
        durationMinutes: Number(durationMinutes),
        workoutType,
        exercises: typeof exercises === 'string' ? exercises : JSON.stringify(exercises || []),
        notes,
        status: 'scheduled',
      },
    });

    return res.status(201).json({ success: true, data: workout });
  } catch (error) {
    console.error('Create workout error:', error);
    return res.status(500).json({ message: 'Mashg\'ulot rejasi yaratishda xatolik' });
  }
}

// 4. Update scheduled workout
export async function updateWorkout(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // workout ID
    const { scheduledDate, durationMinutes, workoutType, exercises, notes, status } = req.body;

    const workout = await prisma.workout.update({
      where: { id },
      data: {
        scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
        durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
        workoutType,
        exercises: exercises ? (typeof exercises === 'string' ? exercises : JSON.stringify(exercises)) : undefined,
        notes,
        status,
      },
    });

    return res.json({ success: true, data: workout });
  } catch (error) {
    return res.status(500).json({ message: 'Mashg\'ulotni yangilashda xatolik' });
  }
}

// 5. Get workouts for specific client
export async function getClientWorkouts(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params; // client ID
    const workouts = await prisma.workout.findMany({
      where: { clientId: id },
      include: { trainer: { include: { user: true } } },
      orderBy: { scheduledDate: 'desc' },
    });

    return res.json({ success: true, data: workouts });
  } catch (error) {
    return res.status(500).json({ message: 'Mijoz mashg\'ulotlarini olishda xatolik' });
  }
}

// 6. Give recommendation (creates a special activity log or writes a goal recommendation)
export async function createRecommendation(req: AuthRequest, res: Response) {
  try {
    const { clientId, notes } = req.body;
    if (!clientId || !notes) {
      return res.status(400).json({ message: 'Mijoz va tavsiya matni kiritilishi shart' });
    }

    // We can update the client's goal/medical conditions or log it in Client activity
    const client = await prisma.client.update({
      where: { id: clientId },
      data: {
        goal: notes, // Store recommendation directly into client goal or medical note
      },
    });

    return res.json({ success: true, message: 'Tavsiya muvaffaqiyatli saqlandi', data: client });
  } catch (error) {
    return res.status(500).json({ message: 'Tavsiya berishda xatolik yuz berdi' });
  }
}

// 7. Get clients progress (summarized data for all active clients)
export async function getClientsProgress(req: AuthRequest, res: Response) {
  try {
    const clients = await prisma.client.findMany({
      include: {
        user: true,
        foodLogs: { orderBy: { trackingDate: 'desc' }, take: 5 },
        activityLogs: { orderBy: { activityDate: 'desc' }, take: 5 },
      },
    });

    const progressData = clients.map(client => {
      // average calories consumed
      const avgCalories = client.foodLogs.reduce((acc, log) => acc + log.totalCalories, 0) / (client.foodLogs.length || 1);
      // average steps walked
      const avgSteps = client.activityLogs.reduce((acc, log) => acc + (log.steps || 0), 0) / (client.activityLogs.length || 1);

      return {
        clientId: client.id,
        fullName: client.user.fullName,
        height: client.height,
        weight: client.weight,
        bmi: client.bmi,
        avgCalories: Math.round(avgCalories),
        avgSteps: Math.round(avgSteps),
        lastUpdated: client.activityLogs[0]?.activityDate || client.createdAt,
      };
    });

    return res.json({ success: true, data: progressData });
  } catch (error) {
    return res.status(500).json({ message: 'Mijozlar natijalarini yuklashda xatolik' });
  }
}

// 8. Get groups assigned to this trainer
export async function getTrainerGroups(req: AuthRequest, res: Response) {
  try {
    const trainerUser = req.user;
    const trainer = await prisma.trainer.findUnique({
      where: { userId: trainerUser?.id },
    });

    if (!trainer) {
      return res.status(403).json({ message: 'Sizda murabbiy profili yo\'q' });
    }

    const groups = await prisma.group.findMany({
      where: { trainerId: trainer.id },
      include: {
        clients: {
          include: { user: true },
        },
      },
    });

    return res.json({ success: true, data: groups });
  } catch (error) {
    console.error('Get trainer groups error:', error);
    return res.status(500).json({ message: 'Guruhlarni yuklashda xatolik' });
  }
}

