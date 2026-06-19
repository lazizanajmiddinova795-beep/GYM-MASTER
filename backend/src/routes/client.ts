import { Router } from 'express';
import { authenticateToken, requirePermission } from '../middleware/auth';
import {
  getClientProfile,
  updateClientProfile,
  getClientMembership,
  getClientWorkoutsList,
  completeWorkout,
  logFood,
  getFoodLogs,
  logCalories,
  getDailyCalories,
  getWeeklyCalories,
  updateWeight,
  getBMI,
  getClientStatistics
} from '../controllers/client';

const router = Router();

// Apply auth to all client routes
router.use(authenticateToken);

router.get('/profile', requirePermission('view_profile'), getClientProfile);
router.put('/profile', requirePermission('update_profile'), updateClientProfile);
router.get('/membership', requirePermission('view_profile'), getClientMembership);
router.get('/workouts', requirePermission('view_workouts'), getClientWorkoutsList);
router.put('/workouts/:id/complete', requirePermission('view_workouts'), completeWorkout);
router.post('/food-tracker', requirePermission('track_food'), logFood);
router.get('/food-tracker', requirePermission('track_food'), getFoodLogs);
router.post('/calories', requirePermission('track_food'), logCalories);
router.get('/calories/daily', requirePermission('track_food'), getDailyCalories);
router.get('/calories/weekly', requirePermission('track_food'), getWeeklyCalories);
router.put('/weight', requirePermission('update_profile'), updateWeight);
router.get('/bmi', requirePermission('view_profile'), getBMI);
router.get('/statistics', requirePermission('view_profile'), getClientStatistics);

export default router;
