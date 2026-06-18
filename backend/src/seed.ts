import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Ma\'lumotlar bazasini tozalash...');
  await prisma.auditLog.deleteMany({});
  await prisma.statistics.deleteMany({});
  await prisma.activityLog.deleteMany({});
  await prisma.dailyFoodTracker.deleteMany({});
  await prisma.workout.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.clientMembership.deleteMany({});
  await prisma.membership.deleteMany({});
  await prisma.trainer.deleteMany({});
  await prisma.client.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Parollarni hashlash...');
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const trainerPasswordHash = await bcrypt.hash('Trainer123!', 10);
  const clientPasswordHash = await bcrypt.hash('Client123!', 10);

  console.log('Foydalanuvchilarni yaratish...');
  // 1. Admin yaratish
  await prisma.user.create({
    data: {
      fullName: 'G\'olib Adminov',
      email: 'admin@gym.com',
      phone: '+998901112233',
      passwordHash: adminPasswordHash,
      role: 'admin',
      dateOfBirth: '1985-05-15',
      gender: 'male',
      isActive: true,
    },
  });

  // 2. Trainer yaratish
  const trainerUser = await prisma.user.create({
    data: {
      fullName: 'Jasur Murabbiy',
      email: 'trainer@gym.com',
      phone: '+998902223344',
      passwordHash: trainerPasswordHash,
      role: 'trainer',
      dateOfBirth: '1990-08-20',
      gender: 'male',
      isActive: true,
    },
  });

  const trainer = await prisma.trainer.create({
    data: {
      userId: trainerUser.id,
      specialization: 'Kardio va Kuch mashqlari',
      experienceYears: 7,
      education: 'Oliy Jismoniy Tarbiya Instituti',
      certifications: 'IFBB certified, Crossfit L1',
      rating: 4.8,
      pricePerHour: 150000,
      isAvailable: true,
    },
  });

  // 3. Client yaratish
  const clientUser = await prisma.user.create({
    data: {
      fullName: 'Anvar Mijozov',
      email: 'client@gym.com',
      phone: '+998903334455',
      passwordHash: clientPasswordHash,
      role: 'client',
      dateOfBirth: '1995-12-10',
      gender: 'male',
      isActive: true,
    },
  });

  const client = await prisma.client.create({
    data: {
      userId: clientUser.id,
      height: 180,
      weight: 85,
      bmi: 26.2,
      goal: 'Vazn yo\'qotish va mushak massasini oshirish',
      medicalConditions: 'Hech qanday og\'ir kasallik yo\'q',
      emergencyContact: '+998909998877',
    },
  });

  console.log('Abonement turlarini yaratish...');
  await prisma.membership.create({
    data: {
      name: 'Standart (1 oy)',
      description: 'Sport zalga cheklanmagan kirish',
      durationDays: 30,
      price: 350000,
      features: JSON.stringify(['Zalga kirish', 'Dush va kiyinish xonasi', 'Kardio zona']),
      isActive: true,
    },
  });

  const premiumMembership = await prisma.membership.create({
    data: {
      name: 'Premium (3 oy)',
      description: 'Zal va murabbiy bilan mashg\'ulotlar',
      durationDays: 90,
      price: 900000,
      features: JSON.stringify(['Zalga kirish', 'Murabbiy yordami', 'Haftada 3 ta shaxsiy mashg\'ulot', 'Dush va Sauna']),
      isActive: true,
    },
  });

  console.log('Mijoz abonementini yaratish...');
  await prisma.clientMembership.create({
    data: {
      clientId: client.id,
      membershipId: premiumMembership.id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      status: 'active',
      paymentStatus: 'paid',
      pricePaid: 900000,
    },
  });

  console.log('To\'lovlarni yaratish...');
  await prisma.payment.create({
    data: {
      clientId: client.id,
      amount: 900000,
      paymentType: 'Karta (UzCard)',
      description: 'Premium (3 oy) abonement to\'lovi',
      transactionId: 'TX-9988776655',
      status: 'successful',
    },
  });

  console.log('Mashg\'ulotlarni yaratish...');
  await prisma.workout.create({
    data: {
      clientId: client.id,
      trainerId: trainer.id,
      scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // ertaga
      durationMinutes: 60,
      workoutType: 'Kuch mashqlari',
      exercises: JSON.stringify([
        { name: 'Squats', sets: 4, reps: 12 },
        { name: 'Bench Press', sets: 4, reps: 10 },
        { name: 'Deadlift', sets: 3, reps: 8 },
      ]),
      notes: 'Boshlang\'ich chigalyozdi mashqlari bilan boshlang.',
      status: 'scheduled',
    },
  });

  console.log('Kunlik ovqatlanishlarni yaratish...');
  await prisma.dailyFoodTracker.create({
    data: {
      clientId: client.id,
      trackingDate: new Date(),
      mealType: 'breakfast',
      foodItems: JSON.stringify([
        { name: 'Tuxum (qaynatilgan)', qty: '3 ta', calories: 210 },
        { name: 'Suli bo\'tqasi', qty: '100g', calories: 150 },
        { name: 'Kofe shakarsiz', qty: '1 stakan', calories: 2 },
      ]),
      totalCalories: 362,
      protein: 24,
      carbs: 40,
      fat: 12,
    },
  });

  console.log('Faollik kuzatuvlarini yaratish...');
  await prisma.activityLog.create({
    data: {
      clientId: client.id,
      activityDate: new Date(),
      steps: 8500,
      activeMinutes: 45,
      caloriesBurned: 450,
      sleepHours: 7.5,
      moodScore: 8,
      notes: 'O\'zimni juda yaxshi his qilyapman.',
    },
  });

  console.log('Statistikalarni yaratish...');
  await prisma.statistics.create({
    data: {
      date: new Date(),
      totalClients: 150,
      activeMemberships: 120,
      totalTrainers: 15,
      dailyRevenue: 1250000,
      weeklyRevenue: 8500000,
      monthlyRevenue: 35000000,
    },
  });

  console.log('Ma\'lumotlar bazasi muvaffaqiyatli seed qilindi!');
}

main()
  .catch((e) => {
    console.error('Seed qilishda xatolik:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
