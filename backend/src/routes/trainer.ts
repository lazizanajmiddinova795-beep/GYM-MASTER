import { Router } from 'express';
import { authenticateToken, requirePermission } from '../middleware/auth';
import {
  getTrainerClients,
  getTrainerClientById,
  createWorkout,
  updateWorkout,
  getClientWorkouts,
  createRecommendation,
  getClientsProgress,
  getTrainerGroups
} from '../controllers/trainer';

const router = Router();

// Apply auth to all trainer routes
router.use(authenticateToken);

router.get('/clients', requirePermission('view_clients'), getTrainerClients);
router.get('/clients/progress', requirePermission('view_statistics'), getClientsProgress);
router.get('/clients/:id', requirePermission('view_clients'), getTrainerClientById);
router.post('/workouts', requirePermission('create_workouts'), createWorkout);
router.put('/workouts/:id', requirePermission('create_workouts'), updateWorkout);
router.get('/workouts/client/:id', requirePermission('view_clients'), getClientWorkouts);
router.post('/recommendations', requirePermission('create_workouts'), createRecommendation);
router.get('/groups', requirePermission('view_clients'), getTrainerGroups);

export default router;
