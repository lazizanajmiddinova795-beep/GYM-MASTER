import { Router } from 'express';
import { authenticateToken, requirePermission } from '../middleware/auth';
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  getNotifications,
  markNotificationRead,
  sendBroadcast,
  createFeedback,
  getFeedbacks,
} from '../controllers/crm';

const router = Router();

// Lead routes
router.get('/leads', authenticateToken, getLeads);
router.post('/leads', authenticateToken, createLead);
router.put('/leads/:id', authenticateToken, updateLead);
router.delete('/leads/:id', authenticateToken, requirePermission('*'), deleteLead);

// Notification routes (All authenticated users can read, only admin can broadcast)
router.get('/notifications', authenticateToken, getNotifications);
router.put('/notifications/:id/read', authenticateToken, markNotificationRead);
router.post('/notifications/broadcast', authenticateToken, requirePermission('*'), sendBroadcast);

// Feedback routes (Clients can submit feedback, Admin/Trainers can read feedbacks)
router.post('/feedback', authenticateToken, createFeedback);
router.get('/feedback', authenticateToken, getFeedbacks);

export default router;
