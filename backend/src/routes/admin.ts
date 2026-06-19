import { Router } from 'express';
import { authenticateToken, requirePermission } from '../middleware/auth';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserActivity,
  getTrainers,
  createTrainer,
  updateTrainer,
  getMemberships,
  createMembership,
  updateMembership,
  getPayments,
  getPaymentStats,
  getDashboardStats,
  getReports,
  generateReport,
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  getExpenses,
  createExpense,
  deleteExpense,
  getAdminClientById,
  updateAdminClient,
  getAdminTrainerById,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getContracts,
  createContract,
  updateContract,
  deleteContract,
  downloadContractPdf,
  createClientContract,
  deleteClientContract,
  generateAiMessage,
  sendSocialMessage
} from '../controllers/admin';

const router = Router();

// Apply auth to all admin routes
router.use(authenticateToken);
router.use(requirePermission('admin_only')); // Admin role has '*' which matches 'admin_only'

// Users
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/users/:id/activity', getUserActivity);

// Trainers
router.get('/trainers', getTrainers);
router.post('/trainers', createTrainer);
router.put('/trainers/:id', updateTrainer);

// Memberships
router.get('/memberships', getMemberships);
router.post('/memberships', createMembership);
router.put('/memberships/:id', updateMembership);

// Payments & Stats
router.get('/payments', getPayments);
router.get('/payments/stats', getPaymentStats);
router.get('/dashboard/stats', getDashboardStats);

// Reports
router.get('/reports', getReports);
router.post('/reports/generate', generateReport);

// Groups
router.get('/groups', getGroups);
router.post('/groups', createGroup);
router.put('/groups/:id', updateGroup);
router.delete('/groups/:id', deleteGroup);

// Expenses
router.get('/expenses', getExpenses);
router.post('/expenses', createExpense);
router.delete('/expenses/:id', deleteExpense);

// Clients
router.get('/clients/:id', getAdminClientById);
router.put('/clients/:id', updateAdminClient);

// Trainers detailed info
router.get('/trainers/:id', getAdminTrainerById);

// Suppliers
router.get('/suppliers', getSuppliers);
router.post('/suppliers', createSupplier);
router.put('/suppliers/:id', updateSupplier);
router.delete('/suppliers/:id', deleteSupplier);

// Contracts
router.get('/contracts', getContracts);
router.post('/contracts', createContract);
router.put('/contracts/:id', updateContract);
router.delete('/contracts/:id', deleteContract);
router.get('/contracts/:id/download', downloadContractPdf);

// Client Contracts
router.post('/clients/contracts', createClientContract);
router.delete('/clients/contracts/:id', deleteClientContract);

// AI CRM & Messaging
router.post('/crm/ai-generate', generateAiMessage);
router.post('/crm/social-send', sendSocialMessage);

// New CRM Dashboard Stats, Gamification Leaderboard & Awards
import { getCrmStats, getLeaderboard, awardAchievement, getTrainerFinanceStats } from '../controllers/admin';
router.get('/crm/stats', getCrmStats);
router.get('/gamification/leaderboard', getLeaderboard);
router.post('/gamification/award', awardAchievement);
router.get('/finance/trainer-stats', getTrainerFinanceStats);

export default router;

