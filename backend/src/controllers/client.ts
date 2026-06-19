import { Response } from 'express';
import prisma from '../services/db';
import { AuthRequest } from '../middleware/auth';

// Helper to get client profile by user ID
async function getClientByUserId(userId: string) {
  return prisma.client.findUnique({
    where: { userId },
    include: { user: true },
  });
}

// 1. Get client profile
export async function getClientProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    const client = await prisma.client.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });
    return res.json({ success: true, data: client });
  } catch (error) {
    return res.status(500).json({ message: 'Profilni yuklashda xatolik' });
  }
}

// 2. Update profile (including height/weight and user details)
export async function updateClientProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Avtorizatsiya xatosi' });

    const { fullName, phone, height, weight, goal, medicalConditions, emergencyContact } = req.body;

    // First update the core user fields
    await prisma.user.update({
      where: { id: userId },
      data: {
        fullName,
        phone,
      },
    });

    // Calculate BMI if height and weight are provided
    let bmi = undefined;
    const h = Number(height);
    const w = Number(weight);
    if (h && w) {
      const heightInMeters = h / 100;
      bmi = Math.round((w / (heightInMeters * heightInMeters)) * 10) / 10; // 1 decimal place
    }

    const client = await prisma.client.update({
      where: { userId },
      data: {
        height: h || undefined,
        weight: w || undefined,
        bmi: bmi || undefined,
        goal,
        medicalConditions,
        emergencyContact,
      },
      include: { user: true },
    });

    return res.json({ success: true, data: client });
  } catch (error) {
    return res.status(500).json({ message: 'Profilni yangilashda xatolik' });
  }
}

// 3. Get membership status
export async function getClientMembership(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const memberships = await prisma.clientMembership.findMany({
      where: { clientId: client.id },
      include: { membership: true },
      orderBy: { endDate: 'desc' },
    });

    return res.json({ success: true, data: memberships[0] || null });
  } catch (error) {
    return res.status(500).json({ message: 'Abonement ma\'lumotlarini yuklashda xatolik' });
  }
}

// 4. Get workouts list
export async function getClientWorkoutsList(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const workouts = await prisma.workout.findMany({
      where: { clientId: client.id },
      include: { trainer: { include: { user: true } } },
      orderBy: { scheduledDate: 'desc' },
    });

    // parse exercises from json
    const parsedWorkouts = workouts.map(w => ({
      ...w,
      exercises: JSON.parse(w.exercises || '[]'),
    }));

    return res.json({ success: true, data: parsedWorkouts });
  } catch (error) {
    return res.status(500).json({ message: 'Mashg\'ulotlarni yuklashda xatolik' });
  }
}

// 5. Food Tracker: Log a meal
export async function logFood(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const { mealType, foodItems, totalCalories, protein, carbs, fat } = req.body;

    if (!mealType || !foodItems || !totalCalories) {
      return res.status(400).json({ message: 'Ovqatlanish turi, taomlar va kaloriya kiritilishi shart' });
    }

    const foodLog = await prisma.dailyFoodTracker.create({
      data: {
        clientId: client.id,
        mealType,
        foodItems: typeof foodItems === 'string' ? foodItems : JSON.stringify(foodItems),
        totalCalories: Number(totalCalories),
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        trackingDate: new Date(),
      },
    });

    return res.status(201).json({ success: true, data: foodLog });
  } catch (error) {
    return res.status(500).json({ message: 'Ovqatlanish kiritishda xatolik yuz berdi' });
  }
}

// 6. Food Tracker: Get meals history
export async function getFoodLogs(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const foodLogs = await prisma.dailyFoodTracker.findMany({
      where: { clientId: client.id },
      orderBy: { trackingDate: 'desc' },
    });

    const parsedLogs = foodLogs.map(log => ({
      ...log,
      foodItems: JSON.parse(log.foodItems || '[]'),
    }));

    return res.json({ success: true, data: parsedLogs });
  } catch (error) {
    return res.status(500).json({ message: 'Ovqatlanish tarixini olishda xatolik' });
  }
}

// 7. Log calories/steps/activities directly
export async function logCalories(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const { steps, activeMinutes, caloriesBurned, sleepHours, moodScore, heartRate, bloodPressure, oxygenLevel, notes } = req.body;

    const activity = await prisma.activityLog.create({
      data: {
        clientId: client.id,
        steps: steps ? Number(steps) : null,
        activeMinutes: activeMinutes ? Number(activeMinutes) : null,
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : null,
        sleepHours: sleepHours ? Number(sleepHours) : null,
        moodScore: moodScore ? Number(moodScore) : null,
        heartRate: heartRate ? Number(heartRate) : null,
        bloodPressure: bloodPressure || null,
        oxygenLevel: oxygenLevel ? Number(oxygenLevel) : null,
        notes,
        activityDate: new Date(),
      },
    });

    return res.status(201).json({ success: true, data: activity });
  } catch (error) {
    return res.status(500).json({ message: 'Kaloriya kiritishda xatolik yuz berdi' });
  }
}

// 8. Daily calories
export async function getDailyCalories(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const foodToday = await prisma.dailyFoodTracker.findMany({
      where: {
        clientId: client.id,
        trackingDate: { gte: todayStart },
      },
    });

    const activityToday = await prisma.activityLog.findMany({
      where: {
        clientId: client.id,
        activityDate: { gte: todayStart },
      },
    });

    const totalEaten = foodToday.reduce((acc, f) => acc + f.totalCalories, 0);
    const totalBurned = activityToday.reduce((acc, a) => acc + (a.caloriesBurned || 0), 0);
    const latestActivity = activityToday.length > 0 ? activityToday[activityToday.length - 1] : null;

    return res.json({
      success: true,
      data: {
        caloriesConsumed: totalEaten,
        caloriesBurned: totalBurned,
        netCalories: totalEaten - totalBurned,
        heartRate: latestActivity?.heartRate || null,
        bloodPressure: latestActivity?.bloodPressure || null,
        oxygenLevel: latestActivity?.oxygenLevel || null,
        steps: latestActivity?.steps || null,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Kunlik kaloriyani hisoblashda xatolik' });
  }
}

// 9. Weekly calories
export async function getWeeklyCalories(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const foodLogs = await prisma.dailyFoodTracker.findMany({
      where: {
        clientId: client.id,
        trackingDate: { gte: sevenDaysAgo },
      },
    });

    // Group food logs by day
    const weeklyData: Record<string, number> = {};
    foodLogs.forEach(log => {
      const dateStr = log.trackingDate.toISOString().split('T')[0];
      weeklyData[dateStr] = (weeklyData[dateStr] || 0) + log.totalCalories;
    });

    return res.json({ success: true, data: weeklyData });
  } catch (error) {
    return res.status(500).json({ message: 'Haftalik kaloriyani hisoblashda xatolik' });
  }
}

// 10. Update weight & recalculate BMI
export async function updateWeight(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const { weight } = req.body;
    if (!weight) return res.status(400).json({ message: 'Vazn kiritilishi shart' });

    const w = Number(weight);
    let bmi = client.bmi;
    if (client.height) {
      const heightInMeters = client.height / 100;
      bmi = Math.round((w / (heightInMeters * heightInMeters)) * 10) / 10;
    }

    const updatedClient = await prisma.client.update({
      where: { id: client.id },
      data: {
        weight: w,
        bmi,
      },
    });

    // Also write a progress log into activity log
    await prisma.activityLog.create({
      data: {
        clientId: client.id,
        notes: `Vazn yangilandi: ${w} kg. Yangi BMI: ${bmi}`,
        activityDate: new Date(),
      },
    });

    return res.json({ success: true, data: updatedClient });
  } catch (error) {
    return res.status(500).json({ message: 'Vaznni yangilashda xatolik yuz berdi' });
  }
}

// 11. Calculate BMI
export async function getBMI(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    return res.json({
      success: true,
      data: {
        height: client.height,
        weight: client.weight,
        bmi: client.bmi,
        status: client.bmi
          ? client.bmi < 18.5
            ? 'Vazn yetishmasligi'
            : client.bmi < 25
            ? 'Normal vazn'
            : client.bmi < 30
            ? 'Semizlikdan oldingi holat'
            : 'Semizlik'
          : 'Kiritilmagan',
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'BMI hisoblashda xatolik yuz berdi' });
  }
}

// 12. Personal Stats
export async function getClientStatistics(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const activityLogs = await prisma.activityLog.findMany({
      where: { clientId: client.id },
      orderBy: { activityDate: 'asc' },
    });

    const foodLogs = await prisma.dailyFoodTracker.findMany({
      where: { clientId: client.id },
      orderBy: { trackingDate: 'asc' },
    });

    return res.json({
      success: true,
      data: {
        activityHistory: activityLogs,
        nutritionHistory: foodLogs,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Statistikalarni olishda xatolik' });
  }
}

// 13. Complete Workout
export async function completeWorkout(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const client = await getClientByUserId(userId || '');
    if (!client) return res.status(404).json({ message: 'Mijoz topilmadi' });

    const workout = await prisma.workout.findUnique({
      where: { id },
    });

    if (!workout || workout.clientId !== client.id) {
      return res.status(404).json({ message: 'Mashg\'ulot topilmadi' });
    }

    const updatedWorkout = await prisma.workout.update({
      where: { id },
      data: { status: 'completed' },
    });

    return res.json({ success: true, data: updatedWorkout });
  } catch (error) {
    console.error('completeWorkout error:', error);
    return res.status(500).json({ message: 'Mashg\'ulotni yakunlashda xatolik yuz berdi' });
  }
}

